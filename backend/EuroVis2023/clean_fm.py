import json

with open('./data/fund_manager.json', 'r', encoding='utf8') as f:
	FUND_MANAGES = json.load(f)

def clean(x):
	types_not_allow = ['货币', '债券', '偏债', '商品', '分级', 'FOF', 'QDII', '传统封闭', '混合-绝对收益', '理财型']
	for t in types_not_allow:
		if t in x['type']:
			return False
	if x ['type'] == '':
		return False
	return True

'''把基金里的货币型、债券型、偏债型都清理掉'''
type_list = []
count = 0
for fm in FUND_MANAGES:
	for fund in fm['history_fund']:
		if fund['type'] == '':
			count += 1
		if fund['type'] not in type_list:
			type_list.append(fund['type'])
	fm['history_fund'] = list(filter(clean, fm['history_fund']))
	
'''清除history_fund为空的基金经理'''
FUND_MANAGES = list(filter(lambda x: len(x['history_fund']) != 0, FUND_MANAGES))

print(len(FUND_MANAGES))


# with open('./data/new_fund_manager.json', 'w', encoding='utf8') as f:
# 	json.dump(FUND_MANAGES, f, ensure_ascii=False) 