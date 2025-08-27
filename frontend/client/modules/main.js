import {createApp} from 'vue';
import {createRouter, createWebHashHistory} from 'vue-router';
import routes from './routers';
import * as d3 from 'd3';
import 'assets/css/main.less';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import mitt from 'mitt';




window.d3 = d3;
var d3lasso = require('d3-lasso');
window.d3 = Object.assign(window.d3,
    {
        lasso: d3lasso.lasso
    });
const router = createRouter({
    history: createWebHashHistory(),
    routes
});
const myApp = createApp({
    el: '#app-wrapper',
});

const bus = {}
const emitter = mitt()

bus.$on = emitter.on
bus.$off = emitter.off
bus.$emit = emitter.emit

myApp.config.globalProperties.$myBus =bus // myBus 是自定义总线属性名
myApp.use(router);

myApp.use(ElementPlus);


myApp.mount("#app-wrapper");



