import requests
import pandas as pd
import json
import re
import time
from bs4 import BeautifulSoup
from datetime import datetime

pd.set_option('mode.chained_assignment', None)

def getFundNav(fundcode):
    '''
    Parameters
    ----------
    fundcode : str
        基金代码.

    Returns
    -------
    fund_nav : DataFrame
        返回基金的净值日期(date)、单位净值(nav)、累计净值(cumnav)、净值回报率(equityReturn)、每份派送金(unitMoney=分红, 没啥用，基本都是'').
    '''
    fund_id = fundcode
    history_tmurl="http://fund.eastmoney.com/pingzhongdata/"+ fund_id +".js?v=20160518155842"
    #?v=20160518155842为时间戳，避免浏览器缓存
    org_content = requests.get(history_tmurl)#向网站发起请求
    raw_data = org_content.text#获取网站返回的文本，即我们在浏览器中看到的全部文本数据
    raw_data = raw_data.replace('\n', '').replace('\r', '')
    try:
        temp_nav = re.findall(r"Data_netWorthTrend\s\=\s(\[\{.+\}\]);\/\*累计净值走势\*\/", raw_data)[0]#运用正则表达式，提取单位净值
    except:
        print('=================================')
        print(fundcode)
        return None

    temp_nav = json.loads(temp_nav)#将文本数据，转化为字典格式
    temp_nav = pd.DataFrame(temp_nav)#将字典转化为dataframe格式
    temp_nav.rename(columns= {"x": "date", "y":"nav"}, inplace=True)#修改列名称，x修改为date，y修改为nav
    n = len(temp_nav["date"])
    for i in range(n):
        temp_nav["date"][i] = time.strftime('%Y-%m-%d',time.localtime(temp_nav["date"][i]/1000.))#因为返回的时间是个时间戳，所以需要将其转化为正常的时间
    temp_nav = temp_nav.set_index('date')#将时间设置为索引
    # temp_cumnav = re.findall(r"Data_ACWorthTrend\s\=\s(\[.+\]);\/\*累计收益率走势\*\/", raw_data)[0]#运用正则表达式，提取累计净值
    # temp_cumnav = eval(temp_cumnav)#累计净值的文本不是字典格式，是list格式，因此使用eval函数，将文本转化为list
    # temp_cumnav = pd.DataFrame(temp_cumnav)#将list转化为dataframe
    # temp_cumnav.rename(columns= {0: "date", 1:"cumnav"}, inplace=True)#重新修改列名
    # m = len(temp_cumnav["date"])
    # for i in range(m):
    #     temp_cumnav["date"][i] = time.strftime('%Y-%m-%d',time.localtime(temp_cumnav["date"][i]/1000.))#因为返回的时间是个时间戳，所以需要将其转化为正常的时间
    # temp_cumnav = temp_cumnav.set_index('date')#将时间设置为索引
    # fund_nav = pd.concat([temp_nav, temp_cumnav],axis=1,join="inner")#将两个dataframe表格按照index进行合并
    return temp_nav

def getFundHoldings(fundcode):
    '''
    Parameters
    ----------
    fundcode : str
        基金代码.

    Returns
    -------
    fund_holdings: dict
    返回基金每季度的持仓股票, 持仓集中度, 换手率, 行业配置
    index中加*号代表进入上市公司的十大流通股东却没有进入单只基金前十大重仓股的个股
    '''

    # 获取基金持仓集中度，换手率和行业配置，之后加入进fund_holdings
    center, turnover = getHoldingTrend(fundcode)
    industry = getIndustry(fundcode)
   
    # 获取基金持仓的股票信息
    metrics = ['index', 'stock_code', 'stock_name', '相关资讯', 'nav_ratio', 'holding_num', 'holding_value'] # 持股数单位：万股，持仓市值单位：万元
    year = 2022 # 从2022往回搜索
    url = f"http://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code={fundcode}&topline=10&year={year}&month="
    res = requests.get(url)
    soup = BeautifulSoup(res.text, 'lxml')
    
    fund_holdings = []
    while len(soup.find_all("tbody")) != 0:
        holdings = []
        year_holdings = {'year': year, 'holdings': holdings}
        for i, quarter_data in enumerate(soup.find_all("tbody")):
            stocks = []
            stocks_center = '--'
            stocks_turnover = '--'
            stocks_hypz = []
            quarter = 4 - i
            if year == 2022:
                quarter -= 1 # 2022年还没到12月，没有4季度
            
            for x in quarter_data.find_all("tr"):
                unit_stock = {}
                for j, y in enumerate(x.find_all("td")):
                    if len(x.find_all("td")) == 7:
                        if j != 3:
                            unit_stock[metrics[j]] = y.text
                    else:
                        if j < 3:
                            unit_stock[metrics[j]] = y.text
                        elif j > 5:
                            unit_stock[metrics[j-2]] = y.text

                stocks.append(unit_stock)
            
            # 将持仓集中度，换手率和行业配置按季度加入到fund_holdings中
            for element in center: # 持仓集中度
                reportday = element['REPORTDATE']
                [yy, mm, _] = reportday.split('-')
                yy = int(yy)
                mm = int(mm)
                if yy == year and ((mm - 1) // 3 + 1) == quarter:
                    stocks_center = str(element['FSTOCKCENTER']) + '%'
                    center.remove(element)
                    break
     
            for element in turnover: # 换手率
                reportday = element['REPORTDATE']
                [yy, mm, _] = reportday.split('-')
                yy = int(yy)
                mm = int(mm)
                if yy == year and ((mm - 1) // 3 + 1) == quarter:
                    stocks_turnover = str(element['STOCKTURNOVER']) + '%'
                    turnover.remove(element)
                    break
            
            for element in industry: # 行业配置
                reportday = element['JZRQ']
                [yy, mm, _] = reportday.split('-')
                yy = int(yy)
                mm = int(mm)
                if yy == year and ((mm - 1) // 3 + 1) == quarter:
                    stocks_hypz = element['HYPZInfo']
                    industry.remove(element)
                    break

            quarter_holdings = {'quarter': quarter, 'stocks': stocks, 'stocks_center': stocks_center, 'stocks_turnover': stocks_turnover, 'stocks_hypz': stocks_hypz}
            holdings.append(quarter_holdings)
        fund_holdings.append(year_holdings)    
         
        year -= 1
        url = f"http://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code={fundcode}&topline=10&year={year}&month="
        res = requests.get(url)
        soup = BeautifulSoup(res.text, 'lxml')

    
    return fund_holdings

def getHoldingTrend(fundcode):
    '''持仓变动走势'''
    url1 = "http://api.fund.eastmoney.com/f10/FundGPTop10/" # 基金股票前10持仓集中度
    url2 = "http://api.fund.eastmoney.com/f10/JJHSL/" # 基金换手率
    heads = {'Host': 'api.fund.eastmoney.com',
            'Referer': 'http://fundf10.eastmoney.com/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/106.0.0.0 Safari/537.36'}
    params = {'fundCode': fundcode, 'year': '', '_': '1666712100463', 'pageindex': '1', 'pagesize': '100'}
    res1 = requests.get(url1, params=params, headers=heads).json()
    res2 = requests.get(url2, params=params, headers=heads).json()
  
    return res1['Data'], res2['Data']

def getIndustry(fundcode):
    '''行业配置'''
    url = "http://api.fund.eastmoney.com/f10/HYPZ/"
    heads = {'Host': 'api.fund.eastmoney.com',
            'Referer': 'http://fundf10.eastmoney.com/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/106.0.0.0 Safari/537.36'}
    params = {'fundCode': fundcode, 'year': '', '_': '1668153557488'}
    res = requests.get(url, params=params, headers=heads).json()
    # print('res:', res)

    fund_industry = []
    listyears = res['Data']['ListYears']
    for y in listyears:
        params['year'] = y
        res = requests.get(url, params=params, headers=heads).json()
        data = res['Data']['QuarterInfos']
        fund_industry.extend(data)
    
    return fund_industry


def getSize(fundcode):
    url = f'http://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=gmbd&mode=0&code={fundcode}&rt=0.18399348723529108'
    res = requests.get(url)
    soup = BeautifulSoup(res.text, 'lxml')
    # print(soup.find_all("tbody")[0].find_all("tr"))
    fund_size = {}
    try:
        for x in soup.find_all("tbody")[0].find_all("tr"):
            day = ''
            size = ''
            for i, y in enumerate(x.find_all("td")):
                if i == 0:
                    try:
                        datetime.strptime(y.text, '%Y-%m-%d')
                        day = y.text
                    except:
                        break
                elif i == 4:
                    size = y.text
            if day != '':
                fund_size[day] = size
    except:
        fund_size = {}
    return fund_size


def getFundHoldings_withouthypz(fundcode):
    '''
    Parameters
    ----------
    fundcode : str
        基金代码.

    Returns
    -------
    fund_holdings: dict
    返回基金每季度的持仓股票, 持仓集中度, 换手率
    index中加*号代表进入上市公司的十大流通股东却没有进入单只基金前十大重仓股的个股
    '''

    # 获取基金持仓集中度，换手率，之后加入进fund_holdings
    center, turnover = getHoldingTrend(fundcode)
   
    # 获取基金持仓的股票信息
    metrics = ['index', 'stock_code', 'stock_name', '相关资讯', 'nav_ratio', 'holding_num', 'holding_value'] # 持股数单位：万股，持仓市值单位：万元
    year = 2022 # 从2022往回搜索
    url = f"http://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code={fundcode}&topline=10&year={year}&month="
    res = requests.get(url)
    soup = BeautifulSoup(res.text, 'lxml')
    
    fund_holdings = []
    while len(soup.find_all("tbody")) != 0:
        holdings = []
        year_holdings = {'year': year, 'holdings': holdings}
        for i, quarter_data in enumerate(soup.find_all("tbody")):
            stocks = []
            stocks_center = '--'
            stocks_turnover = '--'
            quarter = 4 - i
            if year == 2022:
                quarter -= 1 # 2022年还没到12月，没有4季度
            
            for x in quarter_data.find_all("tr"):
                unit_stock = {}
                for j, y in enumerate(x.find_all("td")):
                    if len(x.find_all("td")) == 7:
                        if j != 3:
                            unit_stock[metrics[j]] = y.text
                    else:
                        if j < 3:
                            unit_stock[metrics[j]] = y.text
                        elif j > 5:
                            unit_stock[metrics[j-2]] = y.text

                stocks.append(unit_stock)
            
            # 将持仓集中度，换手率和行业配置按季度加入到fund_holdings中
            for element in center: # 持仓集中度
                reportday = element['REPORTDATE']
                [yy, mm, _] = reportday.split('-')
                yy = int(yy)
                mm = int(mm)
                if yy == year and ((mm - 1) // 3 + 1) == quarter:
                    stocks_center = str(element['FSTOCKCENTER']) + '%'
                    center.remove(element)
                    break
     
            for element in turnover: # 换手率
                reportday = element['REPORTDATE']
                [yy, mm, _] = reportday.split('-')
                yy = int(yy)
                mm = int(mm)
                if yy == year and ((mm - 1) // 3 + 1) == quarter:
                    stocks_turnover = str(element['STOCKTURNOVER']) + '%'
                    turnover.remove(element)
                    break

            quarter_holdings = {'quarter': quarter, 'stocks': stocks, 'stocks_center': stocks_center, 'stocks_turnover': stocks_turnover}
            holdings.append(quarter_holdings)
        fund_holdings.append(year_holdings)    
         
        year -= 1
        url = f"http://fundf10.eastmoney.com/FundArchivesDatas.aspx?type=jjcc&code={fundcode}&topline=10&year={year}&month="
        res = requests.get(url)
        soup = BeautifulSoup(res.text, 'lxml')

    
    return fund_holdings


def convert_to_timestamp(fundcode):
    convertdata = {}
    data = getFundHoldings_withouthypz(fundcode)
    for year_data in data:
        year = year_data['year']
        for quarter_data in year_data['holdings']:
            quarter = quarter_data['quarter']
            # 根据year和quarter构建timestamp
            timestamp = str(year) + '-'
            if quarter == 1:
                timestamp = timestamp + '0' + str(3*quarter) + '-' + '31'
            elif quarter == 2 or quarter == 3:
                timestamp = timestamp + '0' + str(3*quarter) + '-' + '30'
            elif quarter == 4:
                timestamp = timestamp + str(3*quarter) + '-' + '31'
            
            # 计算重仓股占比
            heavyweight_stock_ratio = 0
            for stock in quarter_data['stocks']:
                try:
                    heavyweight_stock_ratio += float(stock['nav_ratio'].replace('%', '').replace(',', ''))
                except:
                    heavyweight_stock_ratio += 0

            # 持仓换手率和投资集中度
            try:
                turnover_rate = float(quarter_data['stocks_turnover'].replace('%', '').replace(',', ''))
            except:
                turnover_rate = 0
            
            try:
                invest_center = float(quarter_data['stocks_center'].replace('%', '').replace(',', ''))
            except:
                invest_center = 0

            convertdata[timestamp] = {'heavyweight_stock_ratio': heavyweight_stock_ratio, 'turnover_rate': turnover_rate, 'invest_center': invest_center}

    return convertdata


def get_top10position(fundcode):
    convertdata = {}
    data = getFundHoldings_withouthypz(fundcode)
    stock_codes = []
    for year_data in data:
        year = year_data['year']
        for quarter_data in year_data['holdings']:
            quarter = quarter_data['quarter']
            # 根据year和quarter构建timestamp
            timestamp = str(year) + '-'
            if quarter == 1:
                timestamp = timestamp + '0' + str(3*quarter) + '-' + '31'
            elif quarter == 2 or quarter == 3:
                timestamp = timestamp + '0' + str(3*quarter) + '-' + '30'
            elif quarter == 4:
                timestamp = timestamp + str(3*quarter) + '-' + '31'
            
            # 统计top 10 stocks
            for stock in quarter_data['stocks']:
                stock['first_appear'] = False
                if stock['stock_code'] not in stock_codes:
                    stock_codes.append(stock['stock_code'])
                    stock['first_appear'] = True
                
            convertdata[timestamp] = quarter_data['stocks']
    
    # with open(f'./data/{fundcode}_top10position.json', 'w', encoding='utf8') as f:
    #     json.dump(convertdata, f, ensure_ascii=False)
    # print(convertdata)
    return convertdata

# get_top10position("011269")
# getFundNav("001700")
# getFundNav("213909")
# fund_info = getFundNav("001186")
# print(type(fund_info))
# print(fund_info.head(10))
# print(fund_info.values[-1])

# getIndustry("161725")
# getHoldingTrend("009341")
# getSize('630005')

# print(convert_to_timestamp('009341'))
# fund_holdings = getFundHoldings("009341")
# print(fund_holdings)
# with open('./data/test_fund_holdings.json', 'w', encoding='utf8') as f:
# 	json.dump(fund_holdings, f, ensure_ascii=False) 