import json
import math
import random
import time
import umap
import ffn
import matplotlib

matplotlib.use('TkAgg')

import matplotlib.pyplot as plt
import pandas as pd
import numpy as np
from datetime import datetime,timedelta
from chinese_calendar import is_holiday
from sklearn.manifold import TSNE
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Lasso
from sklearn.linear_model import Lasso
from sklearn.metrics import r2_score

from get_fundinfo import *

FUND_MANAGES = []
CODE_DICT = {}
ALL_FM_METRICS = []
SELECTED_FUND_MANAGES = []

def init():
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	'''Load all fund managers'''
	with open('./data/new_fund_manager.json', 'r', encoding='utf8') as f:
		FUND_MANAGES = json.load(f)

	'''构造基金经理code和FUND_MANAGES中index的映射'''
	CODE_DICT = {}
	for idx, fm in enumerate(FUND_MANAGES):
		CODE_DICT[fm['code']] = idx

	'''全局变量存metrics'''
	ALL_FM_METRICS = []

def get_all_industry():
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	'''获取所有基金经理的最新行业配置情况和累计任职回报'''
	fms = []
	for e in FUND_MANAGES:	
		fm = {'code': e['code'], 'name': e['name'], 'A': 0, 'B': 0, 'C': 0, 'D': 0, 'E': 0, 'F': 0, 'G': 0, 'H': 0, 'I': 0, 'J': 0, 
		'K': 0, 'L': 0, 'M': 0, 'N': 0, 'O': 0, 'P': 0, 'Q': 0, 'R': 0, 'S': 0, 'return': 0}
		
		total_size = 0
		return_size = 0
		for fund in e['history_fund']:
			# 获取行业配置情况
			if fund['end_time'] == '至今':
				f_i = getIndustry(fund['code'])
				if len(f_i) != 0:
					for i in f_i[0]['HYPZInfo']:
						HYDM = i['HYDM']
						fm[HYDM] += i['SZ']

			# 获取任职回报
			if fund['return'] != '--' and fund['return'] != '-' and fund['size'] != '--':
				total_size += float(fund['size'].replace(',', ''))
				return_ratio = float(fund['return'].replace('%', '').replace(',', '')) * 0.01
				return_size += float(fund['size']) * return_ratio
		
		if total_size != 0:
			fm['return'] = return_size / total_size
		if fm['A'] != 0 or fm['B'] != 0 or fm['C'] != 0 or fm['D'] != 0 or fm['E'] != 0 or fm['F'] != 0 or fm['G'] != 0 or fm['H'] != 0 or fm['I'] != 0\
			or fm['I'] != 0 or fm['J'] != 0 or fm['K'] != 0 or fm['L'] != 0 or fm['M'] != 0 or fm['N'] != 0 or fm['O'] != 0 or fm['P'] != 0 or fm['Q'] != 0\
				or fm['R'] != 0 or fm['S'] != 0:
			fms.append(fm)
	
	with open('./data/new_fms_overview.json', 'w', encoding='utf8') as f:
		json.dump(fms, f, ensure_ascii=False) 
	
	return fms


def get_tsne():
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	'''使用基金经理行业配置情况降维'''
	df = pd.read_json('./data/fms_overview.json')
	X = df.iloc[:, 2:]

	tsne = TSNE(n_components=2)
	results = tsne.fit_transform(X)
	# plt.scatter(x=results[:, 0], y=results[:, 1])
	# plt.show()
	results = results.tolist()
	df['tsne_x'] = [x[0] for x in results]
	df['tsne_y'] = [x[1] for x in results]

	json_data = df.to_json(path_or_buf="./data/fms_tsne.json", orient="records", force_ascii=False)
	
	# UMAP降维
	# reducer = umap.UMAP()
	# r2 = reducer.fit_transform(X)

	return json_data

def select_fm(code_list):
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	SELECTED_FUND_MANAGES = []
	for code in code_list:
		fm_info = FUND_MANAGES[CODE_DICT[str(code)]]
		SELECTED_FUND_MANAGES.append(fm_info)



def compute_metrics_inperiod(chosen_time_period=['2020-01-01', '2021-07-01'], stride=30, avg='arithmetic_mean'):
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	'''
	计算业绩指标, mode=0时提供table数据, mode=1时chosen_time_period有用, 计算该时间段内的指标
	'''
	for fm in SELECTED_FUND_MANAGES:

		# 统计基金经理从业开始时间和结束时间
		start_time = '2023-01-01'
		end_time = '1900-01-01'
		format_pattern = '%Y-%m-%d'

		for fund in fm['history_fund']:
			diff = datetime.strptime(start_time , format_pattern) - datetime.strptime(fund['start_time'], format_pattern)
			if diff.days > 0:
				start_time = fund['start_time']

			if fund['end_time'] == '至今':
				end_time = '2022-11-14'
			else:
				diff = datetime.strptime(end_time , format_pattern) - datetime.strptime(fund['end_time'], format_pattern)
				if diff.days < 0:
					end_time = fund['end_time']
				
		# 从业时间
		employment_length = datetime.strptime(end_time , format_pattern) - datetime.strptime(start_time, format_pattern)

		# 根据chosen_time_period和stride得出timestamp
		trade_day_list = tradedays(chosen_time_period[0], chosen_time_period[1])
		trade_day_list.reverse()
		date_stamps = []
		iteration = len(trade_day_list) // stride
		for i in range(iteration):
			date_stamps.append(trade_day_list[i * stride])

		# 根据chosen_time_period得到可能的report day(用于计算后面的三个指标)
		report_date_stamps = []
		ss = chosen_time_period[0].split('-')
		ee = chosen_time_period[1].split('-')
		report_month = [['03', '31'], ['06', '30'], ['09', '30'], ['12', '31']]
		if int(ee[0]) - int(ss[0]) == 0: # 相差在一年以内
			m = []
			tmp = int(ss[1])
			while tmp < int(ee[1]):
				m.append(tmp)
				tmp += 1
			for rm in report_month:
				if int(rm[0]) in m:
					report_date_stamps.append(ss[0] + '-' + rm[0] + '-' + rm[1])
		elif int(ee[0]) - int(ss[0]) >= 1: # 相差一年以上
			for rm in report_month[(int(ss[1]) - 1) // 3:]:
				report_date_stamps.append(ss[0] + '-' + rm[0] + '-' + rm[1])
			for y in range(1, int(ee[0]) - int(ss[0])):
				for rm in report_month:
					report_date_stamps.append(str(int(ss[0]) + y) + '-' + rm[0] + '-' + rm[1])
			for rm in report_month[:(int(ee[1]) - 1) // 3]:
				report_date_stamps.append(ee[0] + '-' + rm[0] + '-' + rm[1])

		# 基金经理在chosen time period中管理过的基金数量和总规模
		management_nums = 0
		management_size = 0
		# 初始化业绩指标(自定义时间步长的指标)
		returns = init_metric(date_stamps[:-1])
		volatility = init_metric(date_stamps[:-1])
		sharpe = init_metric(date_stamps[:-1])
		max_drawdown = init_metric(date_stamps[:-1])
		
		for fund in fm['history_fund']:
			fund_code = fund['code']
			# 判断哪些timestamp在单只基金的基金经理任期内
			if fund['end_time'] == '至今':
				fund['end_time'] = '2022-11-14'
			valid_date_stamps = []
			for d in date_stamps:
				if (datetime.strptime(d, format_pattern) - datetime.strptime(fund['start_time'], format_pattern)).days >= 0 and\
					(datetime.strptime(d, format_pattern) - datetime.strptime(fund['end_time'], format_pattern)).days <= 0:
					valid_date_stamps.append(d)

			if valid_date_stamps == []:
				continue
			
			management_nums += 1
			# 获取基金的每日净值
			prices = getFundNav(fundcode=fund_code)
			if prices is None:
				continue
			prices = prices.drop(columns=['equityReturn', 'unitMoney'])

			
			# 截取valid_date_stamps内的基金净值
			all_date = prices.index.values.tolist()

			try:
				fund_st_idx = all_date.index(valid_date_stamps[-1])
			except:
				for d in all_date:
					if (datetime.strptime(d, format_pattern) - datetime.strptime(valid_date_stamps[-1], format_pattern)).days > 0:
						fund_st_idx = all_date.index(d)
						break

			try:
				fund_et_idx = all_date.index(valid_date_stamps[0]) + 1
			except:
				for d in all_date:
					if (datetime.strptime(d, format_pattern) - datetime.strptime(valid_date_stamps[0], format_pattern)).days > 0:
						fund_et_idx = all_date.index(d)
						break
			
			prices = prices.iloc[fund_st_idx : fund_et_idx]
			valid_prices = prices.index.values.tolist() # 有基金净值的日期
			if len(valid_prices) == 0:
				continue

			# 获取基金的规模
			sizes = getSize(fundcode=fund_code)
			size_report_days = sizes.keys()

			for stamp in date_stamps[:-1]:
				if (datetime.strptime(stamp , format_pattern) - datetime.strptime(valid_prices[0], format_pattern)).days < 0 or\
					(datetime.strptime(stamp , format_pattern) - datetime.strptime(valid_prices[-1], format_pattern)).days > 0:
					continue
				
				try:
					curr_end_idx = valid_prices.index(stamp)
				except:
					most_close_date = '1900-01-01'
					for d in valid_prices:
						if abs((datetime.strptime(d , format_pattern) - datetime.strptime(stamp, format_pattern)).days) <\
							abs((datetime.strptime(most_close_date , format_pattern) - datetime.strptime(stamp, format_pattern)).days):
							most_close_date = d
					curr_end_idx = valid_prices.index(most_close_date)
				curr_start_idx = (curr_end_idx - stride + 1) if (curr_end_idx - stride + 1) > 0 else 0
				
				# 截取[timestamp - stride, timestamp]内的净值
				sub_prices = prices.iloc[curr_start_idx : curr_end_idx + 1]

				# 根据time stamp向前寻找最近的报告日的基金规模
				curr_size = 0
				for d in size_report_days:
					diff = datetime.strptime(d , format_pattern) - datetime.strptime(stamp, format_pattern)
					if diff.days <= 0:
						try:
							curr_size = float(sizes[d].replace(',', ''))
						except:
							curr_size = 0
						break # 只需要找到第一个在当前time stamp前的时间点即可满足
				
				if stamp == date_stamps[-2]:
					management_size += curr_size
				# 计算指标
				# 回报率
				fund_return = ffn.calc_total_return(sub_prices)
				returns[stamp].append({'code': fund_code, 'value': float(fund_return['nav']), 'curr_size': curr_size})

				# 波动率
				fund_log_return = ffn.to_log_returns(sub_prices)
				std = (fund_log_return['nav'].var()) ** 0.5
				if math.isnan(std):
					std = 0.0
				volatility[stamp].append({'code': fund_code, 'value': std, 'curr_size': curr_size})

				# 夏普值
				sub_returns = ffn.to_returns(sub_prices)
				sub_returns.dropna(axis=0, how='any')
				fund_sharpe = ffn.calc_sharpe(sub_returns)
				if math.isnan(fund_sharpe) or not math.isfinite(fund_sharpe):
					sharpe[stamp].append({'code': fund_code, 'value': 0.0, 'curr_size': curr_size})
				else:
					sharpe[stamp].append({'code': fund_code, 'value': float(fund_sharpe['nav']), 'curr_size': curr_size})

				# 最大回撤
				fund_max_markdown = ffn.calc_max_drawdown(prices)
				max_drawdown[stamp].append({'code': fund_code, 'value': float(fund_max_markdown['nav']), 'curr_size': curr_size})
		
		# 统计换手率、重仓股、集中度三个指标（按季度）
		heavyweight_stock = init_metric(report_date_stamps)
		turnover = init_metric(report_date_stamps)
		center = init_metric(report_date_stamps)

		for fund in fm['history_fund']:
			fund_code = fund['code']
			# 判断哪些report_date_stamps在基金经理任期内
			valid_date_stamps = []
			if fund['end_time'] == '至今':
				fund['end_time'] = '2022-11-14'

			for d in report_date_stamps:
				if (datetime.strptime(d, format_pattern) - datetime.strptime(fund['start_time'], format_pattern)).days >= 0 and\
					(datetime.strptime(d, format_pattern) - datetime.strptime(fund['end_time'], format_pattern)).days <= 0:
					valid_date_stamps.append(d)

			if valid_date_stamps == []:
				continue

			# 获取该基金所有可用的这三个指标信息
			three_metrics = convert_to_timestamp(fund['code'])
			exisit_report_date = list(three_metrics.keys())

			# 根据valid_date_stamps和exisit_report_date的交集确定存在这三个指标的日期
			valid_report_date = list(set(exisit_report_date).intersection(set(valid_date_stamps)))

			# 获取基金的规模
			sizes = getSize(fundcode=fund_code)
			size_report_days = sizes.keys()

			for stamp in valid_report_date:
				try: 
					curr_size = float(sizes[stamp].replace(',', ''))
				except:
					for d in size_report_days:
						diff = datetime.strptime(d , format_pattern) - datetime.strptime(stamp, format_pattern)
						if diff.days <= 0:
							try:
								curr_size = float(sizes[d].replace(',', ''))
							except:
								curr_size = 0
							break # 只需要找到第一个在当前time stamp前的时间点即可满足

				heavyweight_stock[stamp].append({'code': fund['code'], 'value': three_metrics[stamp]['heavyweight_stock_ratio'], 'curr_size': curr_size})
				turnover[stamp].append({'code': fund['code'], 'value': three_metrics[stamp]['turnover_rate'], 'curr_size': curr_size})
				center[stamp].append({'code': fund['code'], 'value': three_metrics[stamp]['invest_center'], 'curr_size': curr_size})
		

		# 根据平均方式对指标求平均
		# 回报率
		for key in returns.keys():
			total_size = 0
			num = 0
			for e in returns[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_return = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in returns[key]:
						avg_return += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in returns[key]:
						avg_return += e['value'] * e['curr_size'] / total_size

			returns[key] = avg_return

		# 波动率
		for key in volatility.keys():
			total_size = 0
			num = 0
			for e in volatility[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_vol = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in volatility[key]:
						avg_vol += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in volatility[key]:
						avg_vol += e['value'] * e['curr_size'] / total_size

			volatility[key] = avg_vol

		# 夏普值
		for key in sharpe.keys():
			total_size = 0
			num = 0
			for e in sharpe[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_sharpe = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in sharpe[key]:
						avg_sharpe += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in sharpe[key]:
						avg_sharpe += e['value'] * e['curr_size'] / total_size

			sharpe[key] = avg_sharpe
		
		# 最大回撤
		for key in max_drawdown.keys():
			total_size = 0
			num = 0
			for e in max_drawdown[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_max_drawdown = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in max_drawdown[key]:
						avg_max_drawdown += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in max_drawdown[key]:
						avg_max_drawdown += e['value'] * e['curr_size'] / total_size

			max_drawdown[key] = avg_max_drawdown

		# 按季度的三个指标
		# 重仓股
		for key in heavyweight_stock.keys():
			total_size = 0
			num = 0
			for e in heavyweight_stock[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_heavy = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in heavyweight_stock[key]:
						avg_heavy += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in heavyweight_stock[key]:
						avg_heavy += e['value'] * e['curr_size'] / total_size
		
			heavyweight_stock[key] = avg_heavy

		# 换手率
		for key in turnover.keys():
			total_size = 0
			num = 0
			for e in turnover[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_turnover = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in turnover[key]:
						avg_turnover += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in turnover[key]:
						avg_turnover += e['value'] * e['curr_size'] / total_size

			turnover[key] = avg_turnover
		
		# 集中度
		for key in center.keys():
			total_size = 0
			num = 0
			for e in center[key]:
				if e['value'] != 0.0:
					total_size += e['curr_size']
					num += 1
			
			avg_center = 0
			if num != 0:
				if avg == 'arithmetic_mean':
					for e in center[key]:
						avg_center += e['value'] / num
				elif avg == 'weight_mean' and total_size != 0:
					for e in center[key]:
						avg_center += e['value'] * e['curr_size'] / total_size
			
			center[key] = avg_center

		# 如果基金经理在这段时间内是否有指标
		nonzero = list(returns.values())
		nonzero = np.array(nonzero)
		nonzero = nonzero[nonzero != 0]

		flag = False if nonzero.size == 0 else True
		# 封装一个基金经理的所有指标
		fm_metrics = {'code': fm['code'], 'name': fm['name'], 'returns': returns, 'volatility': volatility, 'sharpe': sharpe, 'max_drawdown': max_drawdown,
		 'heavyweight_stock': heavyweight_stock, 'turnover': turnover, 'center': center, 'avg_returns': compute_avg(returns), 'avg_vol': compute_avg(volatility), 
		 'avg_sharpe': compute_avg(sharpe), 'avg_drawdown': compute_avg(max_drawdown), 'avg_heavy': compute_avg(heavyweight_stock), 'avg_turnover': compute_avg(turnover), 
		 'avg_center': compute_avg(center), 'exist_flag': flag, 'managment_nums': management_nums, 'management_size': management_size}
		
		ALL_FM_METRICS.append(fm_metrics)
	
	with open('./data/fms_metrics.json', 'w', encoding='utf8') as f:
		json.dump(ALL_FM_METRICS, f, ensure_ascii=False) 
	return ALL_FM_METRICS


def rank_fm(w=None):
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	df = pd.read_json('./data/fms_metrics.json')
	# exist_flag为False的基金经理不加入排名
	df = df[df['exist_flag'] == True]
	df = df.drop(columns=['returns', 'volatility', 'sharpe', 'max_drawdown', 'heavyweight_stock', 'turnover', 'center', 'exist_flag', 'managment_nums', 'management_size'])

	# 正则化
	for i in df.columns.values:
		if i in ['code', 'name']:
			continue
		mean = df[i].mean()
		std = df[i].std()
		for index, row in df.iterrows():
			# row[i] = (row[i] - mean) / std 不行
			df.loc[index, i] = (df.loc[index, i] - mean) / std
	
	if w == None:
		w = [1, 0, 0, 0, 0, 0, 0]
	# 计算z_score
	df['score'] = w[0] * df['avg_returns'] + w[1] * df['avg_vol'] + w[2] * df['avg_sharpe'] + w[3] * df['avg_drawdown'] + w[4] * df['avg_heavy'] + w[5] * df['avg_turnover'] + w[6] * df['avg_center']
	# 按照z_score排序
	df.sort_values(by='score', axis=0, ascending=False, inplace=True)
	print(df)

	ranking = list(df['code'].values)
	print(ranking)

	return ranking
	


def init_metric(date_stamps):
	metric = {}
	for stamp in date_stamps:
		metric[stamp] = []
	
	return metric

def tradedays(start,end):
		'''
		计算两个日期间的交易日
		start:开始时间
		end:结束时间
		'''
		# 字符串格式日期的处理
		if type(start) == str:
				start = datetime.strptime(start,'%Y-%m-%d').date()
		if type(end) == str:
				end = datetime.strptime(end,'%Y-%m-%d').date()
				
		tradeday = []
		while True:
				if start > end:
						break
				if is_holiday(start) or start.weekday()==5 or start.weekday()==6:
						start += timedelta(days=1)
						continue
				tradeday.append(start.strftime("%Y-%m-%d"))
				start += timedelta(days=1)
		return tradeday

def compute_avg(dict):
	l = list(dict.values())
	l = np.array(l)
	l = l[l != 0] # 去除数组中0
	if l.size > 0:
		return float(np.mean(l))
	else:
		return 0 


def simulate_position(fundcode):
	df = getFundNav(fundcode)
	df = df.drop(columns=['equityReturn', 'unitMoney'])
	fund_returns = ffn.to_returns(df)
	fund_returns = fund_returns.dropna(axis=0, how='any')
	fund_returns = fund_returns.reset_index()
	fund_returns.to_csv(fundcode+'_returns.csv', index_label='index')
	print(fund_returns)


	# csv_df = pd.read_csv('./industry_index.csv')
	# csv_df = csv_df.iloc[::-1]
	# csv_df = csv_df.reset_index()
	# csv_df = csv_df.drop(columns=['序号', 'index'])
	# print(csv_df)
	# for index, col in csv_df.iteritems():
	# 	# print(index, col)
	# 	if index == '时间':
	# 		continue
	# 	col = pd.to_numeric(col)
	# 	tmp = ffn.to_returns(col)
	# 	csv_df[index] = tmp
	# csv_df = csv_df.fillna(0.0)
	# print(csv_df)
	# csv_df.to_csv('industry.csv', index_label='index')


def get_managed_fund(fm_code):
	global FUND_MANAGES, CODE_DICT, ALL_FM_METRICS, SELECTED_FUND_MANAGES
	all_data = []
	fund_list = FUND_MANAGES[CODE_DICT[fm_code]]['history_fund']
	for fund in fund_list:
		fund_code = fund['code']
		fund_nav = getFundNav(fund_code)
		fund_nav = fund_nav.drop(columns=['equityReturn', 'unitMoney'])
		fund_returns = ffn.to_returns(fund_nav)
		fund_returns = fund_returns.dropna(axis=0, how='any')
		fund_returns = fund_returns.reset_index()

		industry=pd.read_csv('./industry.csv')
		date_time=industry['时间']
		stride=30
		truncate=30
		rate_name=["申万行业指数:一级行业:农林牧渔(点)","申万行业指数:一级行业:采掘(点)","申万行业指数:一级行业:化工(点)","申万行业指数:一级行业:钢铁(点)","申万行业指数:一级行业:有色金属(点)","申万行业指数:一级行业:电子(点)","申万行业指数:一级行业:家用电器(点)","申万行业指数:一级行业:食品饮料(点)","申万行业指数:一级行业:纺织服装(点)","申万行业指数:一级行业:轻工制造(点)","申万行业指数:一级行业:医药生物(点)","申万行业指数:一级行业:公用事业(点)","申万行业指数:一级行业:交通运输(点)","申万行业指数:一级行业:房地产(点)","申万行业指数:一级行业:商业贸易(点)","申万行业指数:一级行业:休闲服务(点)","申万行业指数:一级行业:综合(点)","申万行业指数:一级行业:建筑材料(点)","申万行业指数:一级行业:建筑装饰(点)","申万行业指数:一级行业:电气设备(点)","申万行业指数:一级行业:国防军工(点)","申万行业指数:一级行业:计算机(点)","申万行业指数:一级行业:传媒(点)","申万行业指数:一级行业:通信(点)","申万行业指数:一级行业:银行(点)","申万行业指数:一级行业:非银金融(点)","申万行业指数:一级行业:汽车(点)","申万行业指数:一级行业:机械设备(点)"]
		industry_series=[]
		date=[]
		if(len(fund_returns['date'])> 18+stride+truncate+10):
			start_date=fund_returns['date'][18]
			end_date=fund_returns['date'][len(fund_returns)-1]
			#print(start_date,end_date)
			start_date_index_in_fund = 18
			end_date_index_in_fund = len(fund_returns)-1
			start_date_index_in_industry=0
			end_date_index_in_industry=0
			for i in range(len(industry)):
					if date_time[i]==start_date:
							start_date_index_in_industry=i
					if date_time[i]== end_date:
							end_date_index_in_industry=i
							break

			#print(start_date_index_in_industry,end_date_index_in_industry)
			for curr_date_index_in_fund in range(start_date_index_in_fund, end_date_index_in_fund - stride-truncate):
					date.append(curr_date_index_in_fund)

					
					
					X_train=[]
					y_train=[]
					# X_test=[]
					# y_test=[]

					for i in range(0,stride):
							X_train.append([])
							for j in range(len(rate_name)):
									X_train[i].append(industry[rate_name[j]][i+curr_date_index_in_fund-start_date_index_in_fund+start_date_index_in_industry])
							y_train.append(fund_returns['nav'][i+curr_date_index_in_fund])


					# for i in range(stride,stride+test_stride):
					# 		X_test.append([])
					# 		for j in range(len(rate_name)):
					# 				X_test[i-stride].append(industry[rate_name[j]][i+curr_date_index_in_fund-start_date_index_in_fund+start_date_index_in_industry])
					# 		y_test.append(fund_returns['nav'][i+curr_date_index_in_fund])
					X_train=np.array(X_train)
					y_train=np.array(y_train)
					# X_test=np.array(X_test)
					# y_test=np.array(y_test)
					#print(len(rate_name),X_train.shape,y_train.shape,X_test.shape,y_test.shape)

					sc_y = StandardScaler()
					sc_x = StandardScaler()
					y_train_std = sc_y.fit_transform(y_train[:, np.newaxis]).flatten()
					X_train_std = sc_x.fit_transform(X_train)
					# X_test_std = sc_x.transform(X_test)
					# y_test_std = sc_y.fit_transform(y_test[:, np.newaxis]).flatten()
					# #print(y_test)
					# # print(sc_y.inverse_transform([y_test_std]))
					# r2_train =[]
					# r2_test =[]
					# norm = []
					alpha=[0.002]
					#alpha = np.linspace(0,1,10)
					for i in range(1):
							lasso = Lasso(alpha = alpha[i],positive=True)
							lasso.fit(X_train_std,y_train_std)
							#y_train_std_predict = lasso.predict(X_train_std)
							# y_test_std_predict = lasso.predict(X_test_std)
							# r2_train = np.append(r2_train,
							# 				r2_score(y_train,sc_y.inverse_transform([y_train_std_predict])[0]))
							# r2_test = np.append(r2_test,
							# 				r2_score(y_test,sc_y.inverse_transform([y_test_std_predict])[0]))
							# norm = np.append(norm,np.linalg.norm(lasso.coef_))
							# r2_score_lasso = r2_score(y_train,sc_y.inverse_transform([y_train_std_predict])[0])
							# print("r^2 on train data : %f" % r2_score_lasso)
							# r2_score_lasso = r2_score(y_test,sc_y.inverse_transform([y_test_std_predict])[0])
							# print("r^2 on test data : %f" % r2_score_lasso)
							#print(rate_name[i],lasso.coef_[i])
							industry_series.append(lasso.coef_)

			change_norm=[]
			industry_series=np.array(industry_series)
			for i in range(1,len(industry_series)):
					change_norm.append(np.linalg.norm(np.array(industry_series[i])-np.array(industry_series[i-1])))
		
		date = date[1:]
		# print(len(change_norm),len(date))
		# print(date)

		# 给fund_nav新增一列width
		fund_nav['width'] = [0] * len(fund_nav)
		# print(fund_returns)
		for i, date_idx in enumerate(date):
			# 根据date_idx在fund_returns中找到日期
			dd = fund_returns.iloc[date_idx]['date']

			fund_nav.loc[dd, 'width'] = float(change_norm[i])
		
		fund_nav['date'] = fund_nav.index
		fund_nav = fund_nav.to_dict('records')
		fund_top10 = get_top10position(fund_code)
		all_data.append({'code': fund_code, 'name': fund['name'], 'start_time': fund['start_time'], 'end_time': fund['end_time'], 'nav': fund_nav, 'top10': fund_top10})
	

	# print(all_data)
	return all_data

# init()
# st = time.time()
# tmp = list(CODE_DICT.keys())
# tmp = random.sample(tmp, 10)
# tmp = ['30679377']
# select_fm(tmp)
# # metrics = compute_metrics_inperiod()
# # rank_fm()
# get_managed_fund('30679377')
# et = time.time()
# print(f'Running time: {et-st} s')

# print(CODE_DICT['30659779'])
