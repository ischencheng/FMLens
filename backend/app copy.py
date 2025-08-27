from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import random
import json,time,datetime



app = Flask(__name__)
CORS(app, supports_credentials=True)

@app.route('/hello', methods=["POST", "GET"])
def hello():
    msg = 'hello'
    return jsonify({
        'msg': msg,
    })


if __name__ == '__main__':
    app.run(debug=True, port=2001)