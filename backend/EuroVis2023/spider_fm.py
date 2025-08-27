'''爬取天天基金网站，所有基金经理人以及所管的基金的信息。
网址:http://fund.eastmoney.com/Data/FundDataPortfolio_Interface.aspx?dt=14&mc=returnjson&ft=all&pn=50&pi=1&sc=abbname&st=asc
关键字: get方法。
流程: 先获取第一层的namenumber,然后对于每一个namenumber爬取第二层的fund的信息。
结果文件: fund_manager.json
'''
from time import time
import requests
import json
from bs4 import BeautifulSoup
 
 
all_fund_managers = []

def get_totalinfo(url):
	fund_managers=[]
	
	rawhtml = requests.get(url)
	listhtmltext = json.loads(rawhtml.text.replace("var returnjson=","").replace("data",'"data"').replace('record','"record"').replace('pages','"pages"').replace("curpage",'"curpage"'))  # 把字符串变成列表

	for i in range(len(listhtmltext['data'])):	
		fund_managers.append((listhtmltext['data'][i][0], listhtmltext['data'][i][1])) # (code, name)

	for item in fund_managers:
		unitnamenum = item[0]
		res = requests.get(f'http://fund.eastmoney.com/manager/{unitnamenum}.html')			
		res.encoding = 'utf8' #解决乱码
		#text=res.text.encode('ISO-8859-1').decode('gb18030') #另一种解决乱码的方式
		soupunit = BeautifulSoup(res.text,"lxml")

		history_fund = []	
		for x in soupunit.find_all("tbody")[1].find_all("tr"):
			fund = {}
			for i, y in enumerate(x.find_all("td")):
				if i == 0:
					fund['code'] = y.text
				elif i == 1:
					fund['name'] = y.text
				elif i == 3:
					fund['type'] = y.text
				elif i == 4:
					fund['size'] = y.text # 单位是亿元
				elif i == 5:
					times = y.text.split( )
					fund['start_time'] = times[0]
					fund['end_time'] = times[2]
				elif i == 7:
					fund['return'] = y.text
			
			history_fund.append(fund)
		all_fund_managers.append({'code': item[0], 'name': item[1], 'history_fund': history_fund})
 
# 获取全部股票型基金经理数据
for page in range(1, 16):
	url = f'http://fund.eastmoney.com/Data/FundDataPortfolio_Interface.aspx?dt=14&mc=returnjson&ft=gp&pn=50&pi={page}&sc=abbname&st=asc' 
	get_totalinfo(url)

# 获取全部混合型基金经理数据
for page in range(1, 46):
	url = f'http://fund.eastmoney.com/Data/FundDataPortfolio_Interface.aspx?dt=14&mc=returnjson&ft=hh&pn=50&pi={page}&sc=abbname&st=asc'
	get_totalinfo(url)

with open('./data/fund_manager.json', 'w', encoding='utf8') as f:
	json.dump(all_fund_managers, f, ensure_ascii=False) 