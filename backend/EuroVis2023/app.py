from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import random
from helper_functions import *



app = Flask(__name__)
CORS(app, supports_credentials=True)

@app.route('/hello', methods=["POST", "GET"])
def hello():
    msg = 'hello'
    return jsonify({
        'msg': msg,
    })

@app.route('/select_fms', methods=["POST", "GET"])
def select_fms():
    res = json.loads(request.args.get('data'))
    selectedFms = res['selectedFms']
    init()
    select_fm(selectedFms)

    return jsonify({
        'msg': 'Select Finish',
    })

@app.route('/get_fm_metrics', methods=["POST", "GET"])
def get_fm_metrics():
    res = json.loads(request.args.get('data'))
    chosen_time_period = res['chosen_time_period']
    print(chosen_time_period)
    stride = res['stride']
    avg = res['avg']

    metrics = compute_metrics_inperiod(chosen_time_period=chosen_time_period, stride=stride, avg=avg)
    print(metrics)
    return jsonify({
        'metrics': metrics,
    })

@app.route('/get_one_fm', methods=["POST", "GET"])
def get_one_fm():
    res = json.loads(request.args.get('data'))
    fm_code = str(res['fmcode'])
    print(fm_code)
    data = get_managed_fund(fm_code=fm_code)

    return jsonify({
        'data': data,
    })

    

@app.route('/summary_plot_data',methods=["POST", "GET"])
def summary_plot_data():
    I=[]
    num_I=20
    for i in range(num_I):
        I.append(i)
    stalk_rate1=[]
    nmu_M1=10
    for i in range(nmu_M1):
        stalk_rate1.append([])
        for j in range(num_I):
            stalk_rate1[i].append(random.random())
    R1=[]
    for i in range(nmu_M1):
        R1.append(random.random())
    
    stalk_rate2=[]
    nmu_M2=10
    for i in range(nmu_M2):
        stalk_rate2.append([])
        for j in range(num_I):
            stalk_rate2[i].append(random.random())
    R2=[]
    for i in range(nmu_M2):
        R2.append(random.random())

    return jsonify({'industry':I,'return_rate1':R1, 'stalk_rate1':stalk_rate1,'return_rate2':R2, 'stalk_rate2':stalk_rate2
    })


# @app.route('/summary_plot_data',methods=["POST", "GET"])

if __name__ == '__main__':
    app.run(debug=True, host='10.20.220.62', port=5001)