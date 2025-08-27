import { AgGridVue } from 'ag-grid-vue3';
// import 'ag-grid-enterprise';
import { reactive, onMounted, ref, h, createHydrationRenderer } from 'vue';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-alpine.css';
import returns from '../agGridComponent/returns.vue';
import max_drawdown from '../agGridComponent/max_drawdown.vue';
import sharpe from '../agGridComponent/sharpe.vue';
import volatility from '../agGridComponent/volatility.vue';
import heavyweight_stock from '../agGridComponent/heavyweight_stock.vue';
import turnover from '../agGridComponent/turnover.vue';
import center from '../agGridComponent/center.vue'
import { tree } from 'd3';
const axios = require('axios');
var dhc = require('d3-horizon-chart');
const SimpleComp = {
    setup(props) {
        const { params } = props
        console.log(params)
        return () => h("span", "hello world!");
    },
};
export default {
    components: {
        // ElTable,
        // ElTableColumn,
        SimpleComp,
        AgGridVue,
        returns,
        volatility,
        sharpe,
        max_drawdown,
        heavyweight_stock,
        turnover,
        center
    },
    data: function () {
        let _this = this;
        const mean_method = ref('')

        const mean_options = [
            {
                value: 'arithmetic_mean',
                label: 'Arithmetic Mean',
            },
            {
                value: 'weight_mean',
                label: 'Weight Mean',
            },
        ]
        let avg = ''
        let rowData = { value: [] };
        let selectedRows = [];
        let selectedFms = [];
        const gridApi = ref(null); // Optional - for accessing Grid's API

        // Obtain API from grid's onGridReady event
        const onGridReady = (params) => {
            gridApi.value = params.api;
        };
        const time_step = ref(10)
        const time_range = ref('')
        const shortcuts = [
            {
                text: 'Last week',
                value: () => {
                    const end = new Date()
                    const start = new Date()
                    start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
                    return [start, end]
                },
            },
            {
                text: 'Last month',
                value: () => {
                    const end = new Date()
                    const start = new Date()
                    start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
                    return [start, end]
                },
            },
            {
                text: 'Last 3 months',
                value: () => {
                    const end = new Date()
                    const start = new Date()
                    start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
                    return [start, end]
                },
            },
        ]
        let fms_metrics = [];
        return {
            mean_method,
            mean_options,
            fms_metrics,
            avg,
            selectedFms,
            onGridReady,
            deselectRows: () => {
                //console.log(gridApi.value.getSelectedRows())
                d3.selectAll('.radar svg .fms_line path')
                    .attr('stroke', 'black')
                    .attr('opacity', 0.1)
                    .attr('fill', 'none')
                    .attr('stroke-width', 2);
                gridApi.value.deselectAll()
            },
            cellWasClicked: (event) => { // Example of consuming Grid Event
                console.log("cell was clicked", event);
                this.selectedRows = gridApi.value.getSelectedRows()
                let selected = this.selectedRows, rows = []
                for (let i = 0; i < selected.length; ++i) {
                    rows.push({fmcode:selected[i]['code'],name:selected[i]['name']})
                }
                this.$myBus.$emit('updateSelectedRows', rows)
            },
            time_step,
            time_range,
            shortcuts,
            selectedRows,
            rowData,
            columnDefs: {
                value: [
                    {
                        headerName: "Name",
                        field: 'name',
                        minWidth: 100,
                        maxWidth: 100
                    },
                    {
                        headerName: "Rank",
                        field: 'rank',
                        minWidth: 120,
                        maxWidth: 120
                    },
                    {
                        headerName: "Return",
                        field: 'returns',
                        cellRenderer: 'returns',
                        cellRendererParams: {
                        },
                    },
                    {
                        headerName: "Volatility",
                        field: 'volatility',
                        cellRenderer: 'volatility',
                        cellRendererParams: {

                        },
                    },
                    {
                        headerName: "Sharpe Ratio",
                        field: 'sharpe',
                        cellRenderer: 'sharpe',
                        cellRendererParams: {

                        },
                    }, {
                        headerName: "Maximum Drawdown",
                        field: 'max_drawdown',
                        cellRenderer: 'max_drawdown',
                        cellRendererParams: {
                        },
                    },

                    {
                        headerName: "Turnover Ratio",
                        field: 'turnover',
                        cellRenderer: 'turnover',
                        cellRendererParams: {
                        },
                    },
                    {
                        headerName: " Top 10 Position",
                        field: 'center',
                        cellRenderer: 'center',
                        cellRendererParams: {
                        },
                    },
                ]
            },
            gridApi: null,
            columnApi: null,
            defaultColDef: {
                sortable: true,
                filter: true,
                enableRowGroup: true,
                flex: 1,
                //minWidth: 0,
                resizable: true,
            },

            rowHeight: null,
        };
    },
    watch: {
        selectedFms: {
            handler(newData, oldData) {
                console.log('selectedFms changes!')
            },
            deep: true
        },
        fms_metrics: {
            handler(newData, oldData) {
                let _this = this;
                console.log('render table')
                console.log(_this.fms_metrics)
                this.render_table(_this.fms_metrics)
            },
            deep: true
        }
    },
    created() {
        this.$myBus.$on("updateSelectedFms", (res) => {
            console.log("selectedFms in agGrid", res)
            this.selectedFms = res;
        });
        this.$myBus.$on("rank_arr", (res) => {
            console.log(res)
            let rank_arr = res['ranking'];
            let _this = this;
            console.log("rank_arr in agGrid", rank_arr)
            for (let i = 0; i < rank_arr.length; ++i) {
                for (let j = 0; j < _this.fms_metrics.length; ++j) {
                    if (parseInt(rank_arr[i]) == parseInt(_this.fms_metrics[j]['code'])) {
                        console.log('here')
                        _this.fms_metrics[j]['rank'] = i+1;
                        break
                    }
                }
            }
        });
        this.rowData.value = [];
        this.rowHeight = 39;
    },

    beforeDestroy: function () {
        this.$myBus.$off("updateSelectedFms");
        this.$myBus.$off("rank_arr");
    },
    methods: {
        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        },
        post: function (route, data) {
            return axios({
                method: 'post',
                url: route,
                params: {
                    data: data, // data 是当前的 reference
                },
                heads: {
                    'content-type': 'application/x-www-form-urlencoded'
                }
            });
        },
        render_table(fms_metrics) {
            let _this = this;
            //console.log(fms_metrics)
            let mycolor = ['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027'];
            //let mycolor = ['#4db6ac', '#81c784', '#aed581', '#dce775', '#fff176', '#ffd54f', '#ffb74d', '#ff8a65']
            //pass computed metrics to radar
            _this.$myBus.$emit('updateFmsMetrics', fms_metrics);

            //bind data to table
            let rowData = []
            let keys = Object.keys(fms_metrics[0])
            console.log(keys)
            for (let i = 0; i < fms_metrics.length; ++i) {
                //if(fms_metrics[i]['exist_flag']==false) continue
                rowData.push({})
                for (let j = 0; j < keys.length; ++j) {
                    if (keys[j] == "code" || keys[j] == 'name' || keys[j] == "avg_returns" || keys[j] == "avg_vol" || keys[j] == "avg_sharpe" || keys[j] == "avg_drawdown" || keys[j] == "avg_heavy" || keys[j] == "avg_turnover" || keys[j] == "avg_center" || keys[j] == "exist_flag" || keys[j] == 'rank')
                        rowData[i][keys[j]] = fms_metrics[i][keys[j]]
                    else {
                        //时间
                        let subkeys = Object.keys(fms_metrics[i][keys[j]])
                        rowData[i][keys[j]] = []
                        for (let k = 0; k < subkeys.length; ++k) {
                            rowData[i][keys[j]].push([new Date(subkeys[k]), fms_metrics[i][keys[j]][subkeys[k]]])
                        }
                    }
                }
            }
            //console.log(rowData)
            _this.rowData.value = rowData
            console.log(_this.rowData.value)




            _this.sleep(100).then(() => {
                // console.log(d3.select('ihg_wrapperli:nth-child(' + 5 + ')'))
                // console.log(d3.selectAll('.ihg_wrapper'))
                //console.log(fms_metrics)
                let group = d3.selectAll('.ihg_wrapper_returns')['_groups'][0]
                let subkeys = Object.keys(fms_metrics[0]['sharpe'])
                let subkeys1 = Object.keys(fms_metrics[0]['turnover'])
                let complete_series = [], width = 190 * group.length;
                let start = new Date(subkeys[0])
                let end = new Date(subkeys[subkeys.length - 1])
                let total_interval = (end - start) * group.length

                //returns

                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys.length; ++k) {
                        series.push(fms_metrics[i]['returns'][subkeys[k]])
                    }
                    for (let k = 1; k < subkeys.length; ++k) {
                        let tmp_interval = (new Date(subkeys[k])) - (new Date(subkeys[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series.length)
                let max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    //console.log(curr)
                    var horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    var horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }



                //volatility
                complete_series = []
                group = d3.selectAll('.ihg_wrapper_volatility')['_groups'][0]
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys.length; ++k) {
                        series.push(fms_metrics[i]['volatility'][subkeys[k]])
                    }
                    for (let k = 1; k < subkeys.length; ++k) {
                        let tmp_interval = (new Date(subkeys[k])) - (new Date(subkeys[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series.length)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    //console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }


                //sharpe
                complete_series = []
                group = d3.selectAll('.ihg_wrapper_sharpe')['_groups'][0]
                //console.log(group)
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys.length; ++k) {
                        series.push(fms_metrics[i]['sharpe'][subkeys[k]])
                    }
                    for (let k = 1; k < subkeys.length; ++k) {
                        let tmp_interval = (new Date(subkeys[k])) - (new Date(subkeys[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    ///console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }



                //max_drawdown
                complete_series = []
                group = d3.selectAll('.ihg_wrapper_max_drawdown')['_groups'][0]
                //console.log(group)
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys.length; ++k) {
                        series.push(fms_metrics[i]['max_drawdown'][subkeys[k]])
                    }
                    for (let k = 1; k < subkeys.length; ++k) {
                        let tmp_interval = (new Date(subkeys[k])) - (new Date(subkeys[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    ///console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }


                //heavyweight_stock
                complete_series = []
                group = d3.selectAll('.ihg_wrapper_heavyweight_stock')['_groups'][0]
                //console.log(group)
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys1.length; ++k) {
                        series.push(fms_metrics[i]['heavyweight_stock'][subkeys1[k]])
                    }
                    for (let k = 1; k < subkeys1.length; ++k) {
                        let tmp_interval = (new Date(subkeys1[k])) - (new Date(subkeys1[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    ///console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }


                //turnover
                complete_series = []
                group = d3.selectAll('.ihg_wrapper_turnover')['_groups'][0]
                //console.log(group)
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys1.length; ++k) {
                        series.push(fms_metrics[i]['turnover'][subkeys1[k]])
                    }
                    for (let k = 1; k < subkeys1.length; ++k) {
                        let tmp_interval = (new Date(subkeys1[k])) - (new Date(subkeys1[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //center
                //console.log(complete_series)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    ///console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }

                complete_series = []
                group = d3.selectAll('.ihg_wrapper_center')['_groups'][0]
                //console.log(group)
                for (let i = 0; i < group.length; ++i) {

                    //console.log(d3.select(group[i]));
                    let series = []
                    for (let k = 0; k < subkeys1.length; ++k) {
                        series.push(fms_metrics[i]['center'][subkeys1[k]])
                    }
                    for (let k = 1; k < subkeys1.length; ++k) {
                        let tmp_interval = (new Date(subkeys1[k])) - (new Date(subkeys1[k - 1]))
                        let num = Math.ceil(tmp_interval / total_interval * width)
                        let linear = d3.interpolateNumber(series[k - 1], series[k]);
                        for (let j = 0; j < num; ++j) {
                            complete_series.push(linear(j / num))
                        }

                    }

                }


                //console.log(complete_series)
                max = Math.max.apply(null, complete_series), min = Math.min.apply(null, complete_series)
                console.log(max, min)
                // for(let i=0;i<complete_series.length;++i){
                //     console.log(complete_series[i])
                // }
                for (let i = 0; i < group.length; ++i) {
                    let start_index = i * Math.floor(complete_series.length / group.length),
                        end_index = (i + 1) * Math.floor(complete_series.length / group.length)
                    let curr = complete_series.slice(start_index, end_index)
                    curr.push(min)
                    curr.push(max)
                    ///console.log(curr)
                    horizonChart = dhc.horizonChart()
                        .height(_this.rowHeight)
                        //.colors(['#313695', '#4575b4', '#74add1', '#abd9e9', '#fee090', '#fdae61', '#f46d43', '#d73027']);
                        .colors(mycolor);
                    horizons = d3.select(group[i])
                        .selectAll('.horizon')
                        .data([curr])
                        .enter().append('div')
                        .attr('class', 'horizon')
                        .each(horizonChart);
                }
            });
        },
        import_selected() {
            let _this = this;
            //向后端传递时间范围和步长，期待返回满足时间范围和步长的基金经理和他的指标
            //console.log(_this.selectedFms)
            _this.post('http://10.19.130.69:5001/select_fms', { selectedFms: _this.selectedFms }).then((data) => {
                return data.data
            }).then((msg) => {
                console.log(msg)
                //console.log(_this.time_range)

                function formatDate(now) {
                    var year = now.getFullYear();
                    var month = now.getMonth() + 1;
                    var date = now.getDate();
                    var hour = now.getHours();
                    var minute = now.getMinutes();
                    var second = now.getSeconds();
                    return year + "-" + month + "-" + date;
                }
                //console.log(formatDate(_this.time_range[0]))
                _this.post('http://10.19.130.69:5001/get_fm_metrics', { chosen_time_period: [formatDate(_this.time_range[0]), formatDate(_this.time_range[1])], stride: _this.time_step, avg: 'arithmetic_mean' }).then((data) => {
                    return data.data.metrics
                }).then((fms_metrics) => {
                    _this.fms_metrics = _this.objArraySort(fms_metrics,'exist_flag')
                })

            })
        },
        test() {
            let _this = this
            fetch('http://127.0.0.1:2001/fms_metrics_table')
                .then(res => res.json())
                .then(function (fms_metrics) {
                    _this.fms_metrics = _this.objArraySort(fms_metrics,'exist_flag');
                    return;
                })
        },
        
        objArraySort(objArr, key) {
            let result = objArr.slice(0);
            return result.sort((b, a) => a[key] - b[key]);
        }

    },

    mounted: function () {
        ///this.test()
    },
    setup() {


        return {


        }
    },
}
