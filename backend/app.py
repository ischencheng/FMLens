from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import random
import json,time,datetime

a=0

app = Flask(__name__)
CORS(app, supports_credentials=True)

@app.route('/hello', methods=["POST", "GET"])
def hello():
    msg = 'hello'
    return jsonify({
        'msg': msg,
    })

@app.route('/fms_metrics_table', methods=["POST", "GET"])
def fms_metrics():
    with open('./casegelan/gelan_aggrid.json','r',encoding='utf-8') as f:
        fms_metrics=json.load(f)
    return jsonify(fms_metrics)

@app.route('/store_tmp_cluster', methods=["POST", "GET"])
def store_tmp_cluster():
    cluster=json.loads(request.args.get('data'))
    turn=int(cluster["turn"])
    if turn==-1:
        with open('./tmp/cluster0.json','w',encoding='utf-8') as f:
            json.dump(cluster,f)
        with open('./tmp/cluster1.json','w',encoding='utf-8') as f:
            json.dump(cluster,f)
    #normalize
    for i in range(len(cluster["selected"])):
        total=0
        for k in range(19):
            total+=cluster["selected"][i][chr(ord('A')+k)]
        for j in range(19):
            cluster["selected"][i][chr(ord('A')+j)+'1']=cluster["selected"][i][chr(ord('A')+j)]/total
    if turn%2==0:
        with open('./tmp/cluster0.json','w',encoding='utf-8') as f:
            json.dump(cluster,f)
    else:
        with open('./tmp/cluster1.json','w',encoding='utf-8') as f:
            json.dump(cluster,f)
    return jsonify('success')



@app.route('/get_tmp_cluster', methods=["POST", "GET"])
def get_tmp_cluster():

    with open('./tmp/cluster0.json','r',encoding='utf-8') as f:
        cluster0=json.load(f)
    with open('./tmp/cluster1.json','r',encoding='utf-8') as f:
        cluster1=json.load(f)
    return jsonify({"cluster0":cluster0,"cluster1":cluster1})

@app.route('/fms',methods=['POST','GET'])
def fms():
    with open('./fms_tsne.json','r',encoding='utf-8') as f:
        fms=json.load(f)
    return jsonify(fms)

@app.route('/prediction', methods=["POST", "GET"])
def prediction():
    global a
    if a%3==0:
        #print(a)
        a=a+1
        with open('./casegelan/gelan_fund.json','r',encoding='utf-8') as f:
            prediction=json.load(f)

    elif a%3==1:
        #print(a)
        a=a+1
        with open('./caseqihe/xingjunliang_fund.json','r',encoding='utf-8') as f:
            prediction=json.load(f)

    elif a%3==2:
        #print(a)
        a=a+1
        with open('./caseqihe/qihe_fund.json','r',encoding='utf-8') as f:
            prediction=json.load(f)

    return jsonify(prediction)


if __name__ == '__main__':
    app.run(debug=True, port=2001)