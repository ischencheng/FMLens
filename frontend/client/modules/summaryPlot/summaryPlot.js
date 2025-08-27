// import HttpHelper from "common/utils/axios_helper.js";
// import { reactive, onMounted, ref} from 'vue';
// import { ElTable, ElTableColumn } from "element-plus";
// import 'element-plus/es/components/table/style/css';
//import {Legend, Swatches} from "d3-color-legend"
import { beeswarm } from 'd3-beeswarm';
import { ref } from 'vue';
import axios from "axios";

export default {
    data() {
        let selected_manager0 = []
        let selected_manager1 = []
        let selected_manager0_intersection_global = []
        let selected_manager1_intersection_global = []
        for (let i = 0; i < 19; ++i) {
            selected_manager0.push([])
            selected_manager1.push([])
        }
        return {
            selected_manager0_intersection_global,
            selected_manager1_intersection_global,
            selected_manager0: selected_manager0,
            selected_manager1: selected_manager1
        };
    },
    components: {
        // ElTable,
        // ElTableColumn,
    },
    mounted: function () {
        this.draw_summary_plot();
    },
    methods: {
        post: function (route, data) {
            return axios({
                method: 'post',
                url: 'http://127.0.0.1:5001/' + route,
                params: {
                    data: data, // data 是当前的 reference
                },
                heads: {
                    'content-type': 'application/x-www-form-urlencoded'
                }
            });
        },
        clear() {
            let _this = this;
            let selection = document.querySelectorAll('svg > g > g.brush rect.selection')
            for (let i = 0; i < selection.length; ++i) {
                selection[i].setAttribute('style', 'display: none;')
            }
            let handle = document.querySelectorAll('svg > g > g.brush rect.handle')
            for (let i = 0; i < handle.length; ++i) {
                handle[i].setAttribute('style', 'display: none;')
            }
            d3.selectAll('.boxplot0').remove();
            for (let i = 0; i < 19; ++i) {
                _this.selected_manager0[i] = []
            }
            d3.selectAll('.boxplot1').remove();
            for (let i = 0; i < 19; ++i) {
                _this.selected_manager1[i] = []
            }
            _this.selected_manager0_intersection_global = []
            _this.elected_manager1_intersection_global = []
        },
        clear1() {
            let _this = this;
            let selection = document.querySelectorAll('svg > g > g.brush rect.selection')
            for (let i = 0; i < selection.length; ++i) {
                if (i % 2 == 0)
                    selection[i].setAttribute('style', 'display: none;')
            }
            let handle = document.querySelectorAll('svg > g > g.brush rect.handle')
            for (let i = 0; i < handle.length / 2; ++i) {
                handle[i].setAttribute('style', 'display: none;')
            }
            d3.selectAll('.boxplot0').remove();
            for (let i = 0; i < 19; ++i) {
                _this.selected_manager0[i] = []
            }
        },
        clear2() {
            let _this = this;
            let selection = document.querySelectorAll('svg > g > g.brush rect.selection')
            for (let i = 0; i < selection.length; ++i) {
                if (i % 2 == 1)
                    selection[i].setAttribute('style', 'display: none;')
            }
            let handle = document.querySelectorAll('svg > g > g.brush rect.handle')
            for (let i = handle.length / 2; i < handle.length; ++i) {
                handle[i].setAttribute('style', 'display: none;')
            }
            d3.selectAll('.boxplot1').remove();
            for (let i = 0; i < 19; ++i) {
                _this.selected_manager1[i] = []
            }
        },
        draw_summary_plot() {
            d3.select(".summary_plot svg").remove();
            let _this = this;
            var margin = { top: 20, left: 50, bottom: 100, right: 50 };
            var legendWidth = 10, legendGap = 20;
            var width = 655 - margin.left - margin.right,
                height = 920 - margin.top - margin.bottom;

            //brush


            var svg = d3
                .select(".summary_plot")
                .append("svg")
                .attr("width", width + margin.left + margin.right + legendWidth + legendGap)
                .attr("height", height + margin.top + margin.bottom)
                .append("g")
                .attr("transform", "translate(" + margin.left + "," + margin.top + ")")

            //console.log(fms)
            //console.log(svg)
            let industry = [];
            for (let i = 0; i < 19; ++i) {
                industry.push(String.fromCharCode('A'.charCodeAt(0) + i))
            }
            //console.log(industry)
            fetch("http://127.0.0.1:2001/get_tmp_cluster")
                .then(res => res.json())
                .then(function (cluster) {
                    console.log(cluster)
                    // let return_rate1 = data.return_rate1;
                    // let stalk_rate1 = data.stalk_rate1;
                    // let return_rate2 = data.return_rate2;
                    // let stalk_rate2 = data.stalk_rate2;

                    //y map
                    let concrete_name = ["Agriculture, forestry, livestock and fisheries", "Mining",
                        "Manufacture", "Electricity, heat, gas and water production and supply",
                        "Construction sector", "Wholesale and retail trade",
                        "Transport, storage and postal services", "Accommodation and catering",
                        "Information transmission, software and information technology services", "Financial industry",
                        "Real estate industry", "Rental and business services",
                        "Scientific research and technical services", "Water, environment and public facilities management",
                        "Residential services, repairs and other services", "Education",
                        "Health and social work", "Culture, sports and entertainment",
                        "Synthesis"]
                    //var y2 = d3.scaleBand().range([0, height]).domain(concrete_name);
                    var y1 = d3.scaleBand().range([0, height]).domain(industry);

                    //yaxis
                    var yaxis1 = svg
                        .append("g")
                        .attr("class", "xaxis")
                        .call(d3.axisLeft(y1).tickSize(0))
                        //.selectAll("text")
                        // .attr('width',20)  
                        // .style("text-anchor", "end")
                        // .attr("dx", "-.8em")
                        // .attr("dy", ".15em")
                        // .attr("transform", "rotate(30)")
                        .select(".domain")
                        .remove();
                    var midcourt = svg
                        .append("g")
                        .attr('class', 'midcourt')
                        .append('path')
                        .attr('d', d3.line()([[width / 2, 0], [width / 2, height]]))
                        .attr('stroke', 'black')
                        .attr('opacity', .2)
                        .style('stroke-width', 6)
                        .style('fill', 'none')

                    //x map
                    var x1 = d3
                        .scaleLinear()
                        .range([0, width / 2])
                        .domain([100, 0]);

                    //xaxis
                    function formatPower(x) {
                        const e = Math.log10(x);
                        if (e !== Math.floor(e)) return; // Ignore non-exact power of ten.
                        return `10${(e + "").replace(/./g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c] || "⁻")}`;
                    }

                    // var xaxis1 = svg
                    //     .append("g")
                    //     .attr("class", "xaxis")
                    //     .attr("transform", "translate(" + 0 + "," + height + ")")
                    //     .call(d3.axisBottom(x1).ticks(5).tickSize(5));

                    var x2 = d3
                        .scaleLinear()
                        .range([width / 2, width])
                        .domain([0, 100]);

                    // var xaxis2 = svg
                    //     .append("g")
                    //     .attr("class", "xaxis")
                    //     .attr("transform", "translate(" + 0 + "," + height + ")")
                    //     .call(d3.axisBottom(x2).ticks(5).tickSize(5));


                    //points
                    let chaos = y1.bandwidth() / 3
                    let num_managers_0 = cluster["cluster0"]["selected"].length;
                    //console.log(num_managers_0)
                    let num_industry = industry.length;
                    let num_managers_1 = cluster["cluster1"]["selected"].length;
                    let min_metric_value = 2
                    let max_metric_value = -1
                    //console.log(_this.value)
                    let metric = _this.value;

                    if (metric == '' || metric == null) return
                    console.log(metric)
                    for (let i = 0; i < num_managers_0; ++i) {
                        let metric_value = 0
                        metric_value = cluster['cluster0']['selected'][i][metric]

                        min_metric_value = Math.min(min_metric_value, metric_value)
                        max_metric_value = Math.max(max_metric_value, metric_value)
                    }

                    for (let i = 0; i < num_managers_1; ++i) {
                        let metric_value = 0
                        metric_value = cluster['cluster1']['selected'][i][metric]

                        min_metric_value = Math.min(min_metric_value, metric_value)
                        max_metric_value = Math.max(max_metric_value, metric_value)
                    }
                    console.log(min_metric_value)
                    console.log(max_metric_value)
                    max_metric_value = 1
                    let mycolor = d3.scaleLinear()
                        //.range(['#3366ff', '#99ff33'])
                        .range(['#313695', '#d73027'])
                        .domain([min_metric_value, max_metric_value])

                    //beeswarm
                    //cluster0
                    let data01 = []
                    for (let i = 0; i < num_industry; ++i) {
                        data01.push([])
                        for (let j = 0; j < num_managers_0; ++j) {
                            data01[i].push(cluster['cluster0']['selected'][j][String.fromCharCode('A'.charCodeAt(0) + i) + '1'])
                        }

                    }
                    //console.log(data1)
                    let data02 = []
                    data01.forEach(d => {
                        d.forEach(dd => {
                            data02.push(dd)
                        })
                    })
                    //console.log(data2)
                    const xScale0 = d3.scaleLinear().domain([0, 1]).range([width / 2, 0]);

                    var xaxis0 = svg
                        .append("g")
                        .attr("class", "xaxis")
                        .attr("transform", "translate(" + 0 + "," + height + ")")
                        .call(d3.axisBottom(xScale0).ticks(5).tickSize(5));

                    var swarmArr0 = data01.map(function (d, i) {
                        return beeswarm()
                            .data(d) // set the data to arrange
                            .distributeOn(function (dd) {
                                // set the value accessor to distribute on
                                // console.log("dd", dd)
                                // console.log("xScale", xScale(+dd))

                                return xScale0(+dd); // evaluated once on each element of data
                            }) // when starting the arrangement
                            .radius(2) // set the radius for overlapping detection
                            .orientation('horizontal') // set the orientation of the arrangement
                            // could also be 'vertical'
                            .side('symetric') // set the side(s) available for accumulation
                            // could also be 'positive' or 'negative'
                            .arrange(); // launch arrangement computation;
                    })

                    let points0 = svg.append('g')
                    points0.selectAll("g")
                        .data(swarmArr0)
                        .enter()
                        .append("g")
                        //.attr('transform', function (d, i) { return `translate(0,${55 * i + 35})` })
                        .each(function (d, i) {
                            d3.select(this)
                                .selectAll('circle')
                                .data(d)
                                .enter()
                                .append('circle')
                                .attr('cx', function (bee) {
                                    return bee.x;
                                })
                                .attr('cy', function (bee) {
                                    return bee.y + y1(industry[i]) + y1.bandwidth() / 2;
                                })
                                .attr('r', 2.5)
                                .attr('class', (dd, j) => {
                                    return 'code_' + cluster['cluster0']['selected'][j]['code']
                                })
                                .attr('opacity', 1)
                                .style("fill", (dd, j) => {
                                    // console.log("feature_value[i][j]", feature_value[i][j])
                                    return mycolor(cluster['cluster0']['selected'][j][metric])
                                })
                        })


                    //cluster1
                    let data11 = []
                    for (let i = 0; i < num_industry; ++i) {
                        data11.push([])
                        for (let j = 0; j < num_managers_1; ++j) {
                            data11[i].push(cluster['cluster1']['selected'][j][String.fromCharCode('A'.charCodeAt(0) + i) + '1'])
                        }

                    }
                    //console.log(data1)
                    let data12 = []
                    data11.forEach(d => {
                        d.forEach(dd => {
                            data12.push(dd)
                        })
                    })
                    //console.log(data2)
                    const xScale1 = d3.scaleLinear().domain([0, 1]).range([width / 2, width]);

                    var xaxis1 = svg
                        .append("g")
                        .attr("class", "xaxis")
                        .attr("transform", "translate(" + 0 + "," + height + ")")
                        .call(d3.axisBottom(xScale1).ticks(5).tickSize(5));

                    var swarmArr1 = data11.map(function (d, i) {
                        return beeswarm()
                            .data(d) // set the data to arrange
                            .distributeOn(function (dd) {
                                // set the value accessor to distribute on
                                // console.log("dd", dd)
                                // console.log("xScale", xScale(+dd))

                                return xScale1(+dd); // evaluated once on each element of data
                            }) // when starting the arrangement
                            .radius(2) // set the radius for overlapping detection
                            .orientation('horizontal') // set the orientation of the arrangement
                            // could also be 'vertical'
                            .side('symetric') // set the side(s) available for accumulation
                            // could also be 'positive' or 'negative'
                            .arrange(); // launch arrangement computation;
                    })



                    let points1 = svg.append('g')
                    points1.selectAll("g")
                        .data(swarmArr1)
                        .enter()
                        .append("g")
                        //.attr('transform', function (d, i) { return `translate(0,${55 * i + 35})` })
                        .each(function (d, i) {
                            d3.select(this)
                                .selectAll('circle')
                                .data(d)
                                .enter()
                                .append('circle')
                                .attr('cx', function (bee) {
                                    return bee.x;
                                })
                                .attr('cy', function (bee) {
                                    return bee.y + y1(industry[i]) + y1.bandwidth() / 2;
                                })
                                .attr('r', 2.5)
                                .attr('class', (dd, j) => {
                                    return 'code_' + cluster['cluster1']['selected'][j]['code']
                                })
                                .attr('opacity', 1)
                                .style("fill", (dd, j) => {
                                    // console.log("feature_value[i][j]", feature_value[i][j])
                                    return mycolor(cluster['cluster1']['selected'][j][metric])
                                })
                        })


                    //cluster 0
                    // let points0 = svg.append('g')
                    // //x1(100 * cluster['cluster0']['selected'][i])
                    // //y1(industry[j]) + y1.bandwidth() / 2 - chaos / 2 + chaos * Math.random()
                    // for (let j=0;j<industry.length;++j) {
                    //     points0.selectAll('points')
                    //         .data(cluster['cluster0']['selected'])
                    //         .enter()
                    //         .append("circle")
                    //         .attr('cx', d=>{
                    //             //console.log(100*d[String.fromCharCode('A'.charCodeAt(0)+j)+'1'])
                    //             return x1(100 * d[String.fromCharCode('A'.charCodeAt(0)+j)+'1'])
                    //         })
                    //         .attr('cy', d=>{
                    //             return y1(industry[j]) + y1.bandwidth() / 2 - chaos / 2 + chaos * Math.random()})
                    //         .attr("r", y1.bandwidth() / 10)
                    //         .attr('stroke', 'none')
                    //         .attr('opacity', .4)
                    //         .style('fill', d=>mycolor(d[metric]))
                    // }

                    // // //cluster1

                    // let points1 = svg.append('g');
                    // for (let j=0;j<industry.length;++j) {
                    //     points1.selectAll('points')
                    //         .data(cluster['cluster1']['selected'])
                    //         .enter()
                    //         .append("circle")
                    //         .attr('cx', d=>{
                    //             //console.log(100*d[String.fromCharCode('A'.charCodeAt(0)+j)+'1'])
                    //             return x2(100 * d[String.fromCharCode('A'.charCodeAt(0)+j)+'1'])
                    //         })
                    //         .attr('cy', d=>{
                    //             return y1(industry[j]) + y1.bandwidth() / 2 - chaos / 2 + chaos * Math.random()})
                    //         .attr("r", y1.bandwidth() / 10)
                    //         .attr('stroke', 'none')
                    //         .attr('opacity', .4)
                    //         .style('fill', d=>mycolor(d[metric]))
                    // }
                    //legend

                    let dispalcement = width + legendGap;

                    var lg = svg.append("defs").append("linearGradient")
                        .attr("id", "mygrad")
                        .attr("x1", "0%")
                        .attr("x2", "0%")
                        .attr("y1", "0%")
                        .attr("y2", "100%")
                        ;
                    lg.append("stop")
                        .attr("offset", "0%")
                        //.style("stop-color", '#99ff33')
                        .style("stop-color", 'red')
                        .style("stop-opacity", 1)

                    lg.append("stop")
                        .attr("offset", "100%")
                        //.style("stop-color",'#3366ff' )
                        .style("stop-color", 'blue')
                        .style("stop-opacity", 1)

                    let legend = svg.append("g")
                        .attr("transform", 'translate(' + dispalcement + ',0)')
                        .attr("class", "legend")

                    legend.append('rect')
                        .attr('width', legendWidth)
                        .attr('height', height - 50)
                        .attr('transform', 'translate(0,30)')
                        .attr('fill', "url(#mygrad)")

                    let text_anchor1 = legend.append('g')
                        .attr('transform', 'translate(' + (legendGap - 30) + ',' + legendGap * 0.4 + ')')
                    text_anchor1.append('text')
                        .attr('text-anchor', 'start')
                        .attr("font-family", "sans-serif")
                        .text("High")
                    let text_anchor2 = legend.append('g')
                        .attr('transform', 'translate(' + (legendGap - 30) + ',' + (height) + ')')
                    text_anchor2.append('text')
                        .attr('text-anchor', 'start')
                        .attr("font-family", "sans-serif")
                        .text("Low")




                    function drawBoxPlot(selected_manager_intersection, cluster_id) {
                        //console.log(document.querySelectorAll('.boxplot0'))
                        // if (document.querySelectorAll('.boxplot0').length == 0) {
                        //     for (let i = 0; i < num_industry; ++i) {
                        //         selected_manager0.push([])
                        //     }
                        // }
                        // if (document.querySelectorAll('.boxplot1').length == 0) {
                        //     for (let i = 0; i < num_industry; ++i) {
                        //         selected_manager1.push([])
                        //     }
                        // }
                        // if (selected_manager_intersection.length == 0) {
                        //     d3.selectAll('.boxplot0').remove();
                        //     d3.selectAll('.boxplot1').remove();
                        //     return;
                        // }
                        let median = [], q1 = [], q3 = [], min = [], max = [], interval = [], total = []
                        //
                        if (cluster_id == 0) {
                            //console.log("here")
                            d3.selectAll('.boxplot0').remove();
                            for (let i = 0; i < num_industry; ++i) {
                                let selected_array = []
                                //console.log(selected_manager_intersection.length)
                                for (let j = 0; j < selected_manager_intersection.length; ++j) {
                                    selected_array.push(data01[i][selected_manager_intersection[j]])
                                }
                                //console.log(selected_array)
                                median.push(d3.quantile(selected_array.sort((a, b) => a - b), .5))
                                q1.push(d3.quantile(selected_array.sort((a, b) => a - b), .25))
                                q3.push(d3.quantile(selected_array.sort((a, b) => a - b), .75))
                                interval.push(q3[i] - q1[i])
                                min.push(d3.quantile(selected_array.sort((a, b) => a - b), 0))
                                max.push(d3.quantile(selected_array.sort((a, b) => a - b), 1))
                                total.push({ key: i, value: { q1: q1[i], median: median[i], q3: q3[i], interval: interval[i], max: max[i], min: min[i] } })
                            }
                            //box
                            // y1(industry[j]) + y1.bandwidth() / 2
                            //console.log(total)
                            svg.append('g')
                                .attr('class', 'boxplot0')
                                .selectAll("box")
                                .data(total)
                                .enter()
                                .append("rect")
                                .attr("x", d => x1(100 * d.value.q3))
                                .attr("width", d => x1(100 * d.value.q1) - x1(100 * d.value.q3))
                                .attr("y", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("height", y1.bandwidth() / 2)
                                .attr("stroke", "black")
                                .style("fill", "rgb(255,255,255)")
                                .style("opacity", 0.6)


                            //medianline
                            svg.append('g')
                                .attr('class', 'boxplot0')
                                .selectAll("medianline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x1(100 * d.value.median))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x1(100 * d.value.median))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")
                            //.attr("width", 80)


                            svg.append('g')
                                .attr('class', 'boxplot0')
                                .selectAll("maxline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x1(100 * d.value.max))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x1(100 * d.value.max))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")

                            svg.append('g')
                                .attr('class', 'boxplot0')
                                .selectAll("minline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x1(100 * d.value.min))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x1(100 * d.value.min))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")
                            //horizontalline
                            svg.append('g')
                                .attr('class', 'boxplot0')
                                .selectAll("horizontalline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x1(100 * d.value.min))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 2)
                                .attr("x2", d => x1(100 * d.value.max))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 2)
                                .attr("stroke", "black")
                            // //.attr("width", 80)

                        }
                        else if (cluster_id == 1) {
                            d3.selectAll('.boxplot1').remove();
                            for (let i = 0; i < num_industry; ++i) {
                                let selected_array = []
                                //console.log(selected_manager_intersection.length)
                                for (let j = 0; j < selected_manager_intersection.length; ++j) {
                                    selected_array.push(data11[i][selected_manager_intersection[j]])
                                }
                                //console.log(data11)
                                //console.log(selected_array)
                                median.push(d3.quantile(selected_array.sort((a, b) => a - b), .5))
                                q1.push(d3.quantile(selected_array.sort((a, b) => a - b), .25))
                                q3.push(d3.quantile(selected_array.sort((a, b) => a - b), .75))
                                interval.push(q3[i] - q1[i])
                                min.push(d3.quantile(selected_array.sort((a, b) => a - b), 0))
                                max.push(d3.quantile(selected_array.sort((a, b) => a - b), 1))
                                total.push({ key: i, value: { q1: q1[i], median: median[i], q3: q3[i], interval: interval[i], max: max[i], min: min[i] } })
                            }
                            //box
                            // y1(industry[j]) + y1.bandwidth() / 2
                            //console.log(total)
                            svg.append('g')
                                .attr('class', 'boxplot1')
                                .selectAll("box")
                                .data(total)
                                .enter()
                                .append("rect")
                                .attr("x", d => x2(100 * d.value.q1))
                                .attr("width", d => x2(100 * d.value.q3) - x2(100 * d.value.q1))
                                .attr("y", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("height", y1.bandwidth() / 2)
                                .attr("stroke", "black")
                                .style("fill", "rgb(255,255,255)")
                                .style("opacity", 0.6)

                            //medianline
                            svg.append('g')
                                .attr('class', 'boxplot1')
                                .selectAll("medianline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x2(100 * d.value.median))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x2(100 * d.value.median))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")
                            //.attr("width", 80)


                            svg.append('g')
                                .attr('class', 'boxplot1')
                                .selectAll("maxline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x2(100 * d.value.max))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x2(100 * d.value.max))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")

                            svg.append('g')
                                .attr('class', 'boxplot1')
                                .selectAll("minline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x2(100 * d.value.min))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() * 3 / 4)
                                .attr("x2", d => x2(100 * d.value.min))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 4)
                                .attr("stroke", "black")
                            //horizontalline
                            svg.append('g')
                                .attr('class', 'boxplot1')
                                .selectAll("horizontalline")
                                .data(total)
                                .enter()
                                .append("line")
                                .attr("x1", d => x2(100 * d.value.min))
                                .attr("y1", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 2)
                                .attr("x2", d => x2(100 * d.value.max))
                                .attr("y2", d => y1(String.fromCharCode('A'.charCodeAt(0) + d.key)) + y1.bandwidth() / 2)
                                .attr("stroke", "black")
                            //.attr("width", 80)   
                        }


                        //console.log(stalk_rate1)
                    }



                    for (let i = 0; i < num_industry; ++i) {
                        _this.selected_manager0[i] = []
                        _this.selected_manager1[i] = []
                    }

                    function brushed() {
                        let selection = d3.event.selection;
                        if (selection == null) return
                        let cluster_id = Math.floor(selection[0] / (width / 2))
                        let rate_low_bound0 = (1 - (selection[1] / (width / 2)))
                        let rate_upper_bound0 = (1 - (selection[0] / (width / 2)))
                        let rate_low_bound1 = (selection[0] - width / 2) / (width / 2)
                        let rate_upper_bound1 = (selection[1] - width / 2) / (width / 2)
                        // console.log(rate_low_bound)
                        // console.log(rate_upper_bound)
                        var posX = 0, posY = 0;
                        var event = event || window.event;
                        if (event.layerX || event.layerY) {
                            posX = event.layerX
                            posY = event.layerY
                        }
                        if (event.pageX || event.pageY) {
                            posX = event.pageX;
                            posY = event.pageY;
                        } else if (event.clientX || event.clientY) {
                            posX = event.clientX + document.documentElement.scrollLeft + document.body.scrollLeft;
                            posY = event.clientY + document.documentElement.scrollTop + document.body.scrollTop;
                        }


                        //console.log(posX-margin.left)
                        //console.log(Math.floor((posY-margin.top)/y1.bandwidth()))
                        //console.log(posY)
                        let industry_id = Math.floor((posY - 710) / y1.bandwidth())
                        //console.log(industry_id)
                        if (cluster_id == 0) {
                            console.log(rate_low_bound0)
                            console.log(rate_upper_bound0)
                            _this.selected_manager0[industry_id] = []
                            for (let i = 0; i < num_managers_0; ++i) {
                                //console.log(data01[industry_id][i])
                                if (rate_low_bound0 < data01[industry_id][i] && data01[industry_id][i] < rate_upper_bound0)
                                    _this.selected_manager0[industry_id].push(i)
                            }
                            console.log(_this.selected_manager0)
                            let selected_manager0_intersection = []
                            for (let i = 0; i < num_managers_0; ++i) {
                                selected_manager0_intersection.push(i)
                            }

                            for (let i = 0; i < num_industry; ++i) {

                                if (_this.selected_manager0[i].length > 0) {
                                    //console.log(selected_manager1[i])
                                    selected_manager0_intersection = _this.selected_manager0[i].filter(function (v) { return selected_manager0_intersection.indexOf(v) > -1 })
                                }

                            }
                            //console.log(selected_manager1)
                            console.log(selected_manager0_intersection, cluster_id)
                            _this.selected_manager0_intersection_global = selected_manager0_intersection
                            drawBoxPlot(selected_manager0_intersection, cluster_id)
                            let fmcode = []
                            for (let i = 0; i < selected_manager0_intersection.length; ++i) {
                                fmcode.push(cluster["cluster0"]["selected"][selected_manager0_intersection[i]]['code'])
                            }
                            for (let i = 0; i < _this.selected_manager1_intersection_global.length; ++i) {
                                fmcode.push(cluster["cluster1"]["selected"][_this.selected_manager1_intersection_global[i]]['code'])
                            }
                            //console.log(fmcode)
                            //传selected_manager0_intersection到后端，Bview import
                            console.log(fmcode)
                            _this.$myBus.$emit('updateSelectedFms', fmcode);
                        }
                        if (cluster_id == 1) {
                            console.log(rate_low_bound1)
                            console.log(rate_upper_bound1)
                            _this.selected_manager1[industry_id] = []
                            for (let i = 0; i < num_managers_1; ++i) {
                                //console.log(data11[industry_id][i])
                                if (rate_low_bound1 < data11[industry_id][i] && data11[industry_id][i] < rate_upper_bound1)
                                    _this.selected_manager1[industry_id].push(i)
                            }

                            let selected_manager1_intersection = []
                            for (let i = 0; i < num_managers_1; ++i) {
                                selected_manager1_intersection.push(i)
                            }

                            for (let i = 0; i < num_industry; ++i) {

                                if (_this.selected_manager1[i].length > 0) {
                                    selected_manager1_intersection = _this.selected_manager1[i].filter(function (v) { return selected_manager1_intersection.indexOf(v) > -1 })
                                }
                            }
                            console.log(selected_manager1_intersection, cluster_id)
                            _this.selected_manager1_intersection_global = selected_manager1_intersection
                            drawBoxPlot(selected_manager1_intersection, cluster_id)
                            let fmcode = []
                            for (let i = 0; i < selected_manager1_intersection.length; ++i) {
                                fmcode.push(cluster["cluster1"]["selected"][selected_manager1_intersection[i]]['code'])
                            }
                            for (let i = 0; i < _this.selected_manager0_intersection_global.length; ++i) {
                                fmcode.push(cluster["cluster0"]["selected"][_this.selected_manager0_intersection_global[i]]['code'])
                            }
                            console.log(fmcode)
                            _this.$myBus.$emit('updateSelectedFms', fmcode);
                        }
                        //console.log(selected_manager.length)






                        // points1.attr("fill", selection && (d => contains(selection, d) ? "red" : null));
                    }

                    function contains([[x0, y0], [x1, y1]], [x, y]) {
                        return x >= x0 && x < x1 && y >= y0 && y < y1;
                    }
                    let mybrush = d3.brushX()


                    let brush = svg.append('g').attr('class', 'brush')
                    for (let i = 0; i < num_industry; ++i) {
                        let extent = [[0, i * y1.bandwidth() + y1.bandwidth() / 4], [width / 2, i * y1.bandwidth() + 3 * y1.bandwidth() / 4]]
                        mybrush.extent(extent)
                            .on("end", brushed)
                        brush.append('g')
                            .call(mybrush)
                    }

                    for (let i = 0; i < num_industry; ++i) {
                        let extent = [[width / 2, i * y1.bandwidth() + y1.bandwidth() / 4], [width, i * y1.bandwidth() + 3 * y1.bandwidth() / 4]]
                        mybrush.extent(extent)
                            .on("end", brushed)
                        brush.append('g')
                            .call(mybrush)
                    }
                    return;
                })
        },
    },
    setup() {
        const value = ref('')

        const options = [
            {
                value: 'return',
                label: 'Return Rate',
            },
            {
                value: 'volatility',
                label: 'Volatility',
            },
            {
                value: 'sharpe',
                label: 'Sharpe Ratio',
            },
            {
                value: 'drawdown',
                label: 'Maximum Drawdown',
            },
            {
                value: 'turnover',
                label: 'Turnover Ratio',
            },
            {
                value: 'center',
                label: 'Top 10 Position',
            },
        ];
        return {
            value,
            options
        };
    }

};
