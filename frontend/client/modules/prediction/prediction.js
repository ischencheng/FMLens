import { format } from "crypto-js";
import { max } from "d3";
import { valueEquals } from "element-plus";

const axios = require("axios");
export default {
    data() {
        let selectedRows = [{ fmcode: '1234', name: 'Li ping' }];
        return {
            selectedRows,


            //el-tab
            editableTabsValue: '0',
            editableTabs: [],
            tabIndex: -1,

        };
    },
    mounted() {

        //this.test()
    },
    watch: {
        selectedRows: {
            handler(newData, oldData) {
                let _this = this;
                console.log("selectedRows changes in prediction!", _this.selectedRows);
                //this.draw_prediction_per_fund();
                this.test();
            },
            deep: true,
        },
    },
    created() {
        this.$myBus.$on("updateSelectedRows", (res) => {
            console.log("selectedRows in prediction", res);
            this.selectedRows = res;
        });
    },
    beforeDestroy: function () {
        this.$myBus.$off("updateSelectedRows");
    },
    methods: {
        handleTabsEdit(targetName, action) {
            let newTabName = ++this.tabIndex + '';
            this.editableTabs.push({
                title: this.selectedRows[0]['name'],
                name: newTabName,
                content: ''
            });
            this.editableTabsValue = newTabName;
            // if (action === 'add') {

            // }
            if (action === 'remove') {
                let tabs = this.editableTabs;
                let activeName = this.editableTabsValue;
                if (activeName === targetName) {
                    tabs.forEach((tab, index) => {
                        if (tab.name === targetName) {
                            let nextTab = tabs[index + 1] || tabs[index - 1];
                            if (nextTab) {
                                activeName = nextTab.name;
                            }
                        }
                    });
                }

                this.editableTabsValue = activeName;
                this.editableTabs = tabs.filter(tab => tab.name !== targetName);
            }
        },
        post: function (route, data) {
            return axios({
                method: "post",
                url: route,
                params: {
                    data: data, // data 是当前的 reference
                },
                heads: {
                    "content-type": "application/x-www-form-urlencoded",
                },
            });
        },
        draw_prediction_per_fund() {
            let _this = this;
            _this
                .post("http://10.19.130.69:5001/get_one_fm", {
                    fmcode: this.selectedRows[0]['fmcode'],
                })
                .then((data) => {
                    return data.data;
                })
                .then((data) => {
                    console.log(data.data);
                    _this.handleTabsEdit()
                    return data.data; //same
                })
                .then((arr) => {
                    //d3.selectAll(".prediction_wrapper .prediction svg").remove();
                    console.log(arr);
                    function path(d) {
                        return d3.linkHorizontal()({
                            source: [d.x0, d.y0],
                            target: [d.x1, d.y1],
                        });
                    }
                    let tooltip_arr = [],
                        focus_arr = [],
                        mouseLine_arr = [],
                        xContext_arr = [],
                        yContext_arr = [],
                        xFocus_arr = [],
                        yFocus_arr = [],
                        focusChartLines_arr = [],
                        svg_arr = [],
                        xAxisFocus_arr = [],
                        xAxisContext_arr = [],
                        yAxisFocus_arr = [],
                        lineFocus_arr = [],
                        lineContext_arr = [],
                        context_arr = [],
                        contextBrush_arr = [],
                        tooltipBackground_arr = [],
                        tooltipText_arr = [],
                        dates_arr = [],
                        rectOverlay_arr = [],
                        maxYAxisValue_arr = [],
                        minYAxisValue_arr = [],
                        zoom_arr = [],
                        brush_arr = [],
                        zoomed_arr = [],
                        brushed_arr = [],
                        focusMouseMove_arr = [],
                        focusMouseOver_arr = [],
                        focusMouseOut_arr = [],
                        focusChartLines_arr1 = [],
                        treeglyphs_arr = [],
                        maxFund_arr = [],
                        minFund_arr = [],
                        tree_tooltip_arr = [],
                        tree_tooltipBackground_arr = [],
                        tree_tooltipText_arr = [];
                    let tab = d3
                        .select(".prediction_wrapper #pane-" + _this.tabIndex)
                        .append("div")
                        .attr("class", "prediction")
                    //.attr('height',670)
                    // .attr("overflow-y", "auto")
                    // .attr("overflow-x", "hidden")
                    for (let i = 0; i < arr.length; ++i) {
                        var width = 1400,
                            height = 200,
                            treeHeight = 150;
                        var svg = tab
                            .append("div")
                            .attr("class", "chart")
                            .attr("style", " width:1420px; border-top: solid; border-color:rgba(0,0,0,0.3); border-width:3px;padding:10px; border-radius:20px")
                            .append("svg")
                            .attr("width", width)
                            .attr("height", height + treeHeight)
                            .attr("class", "chart_" + i);
                        svg_arr.push(svg);
                        /*
                                                Brush & Zoom area chart block to work with mulit-line charts.
                                                Combining d3-brush and d3-zoom to implement Focus + Context.
                                                
                                                The focus chart is the main larger one where the zooming occurs.
                                                The context chart is the smaller one below where the brush is used to specify a focused area.
                                                */

                        // sets margins for both charts
                        var focusChartMargin = {
                            top: 20,
                            right: 100,
                            bottom: 20,
                            left: 60,
                        };
                        var contextChartMargin = {
                            top: 20,
                            right: 75,
                            bottom: 20,
                            left: 1300,
                        };

                        // width of both charts
                        var chartWidth =
                            width - focusChartMargin.left - focusChartMargin.right;

                        // height of either chart
                        var focusChartHeight =
                            height - focusChartMargin.top - focusChartMargin.bottom;
                        var contextChartHeight =
                            width - contextChartMargin.left - contextChartMargin.right;
                        // bootstraps the d3 parent selection
                        svg
                            .append("svg")
                            .attr(
                                "width",
                                chartWidth + focusChartMargin.left + focusChartMargin.right
                            )
                            .attr(
                                "height",
                                focusChartHeight +
                                focusChartMargin.top +
                                focusChartMargin.bottom +
                                treeHeight
                            )
                            .append("g")
                            .attr("transform", "translate(" + focusChartMargin.left + ",0)")
                            .attr("overflow", "visible");

                        // function to parse date field
                        var parseTime = d3.timeParse("%Y-%m-%d");
                        //console.log(parseTime)
                        // group all dates to get range for x axis later
                        var dates = [];
                        // group y axis values (value) of all lines to x axis (key)
                        var groupValuesByX = {};
                        for (let j = 0; j < arr[i]["nav"].length; ++j) {
                            dates.push(parseTime(arr[i]["nav"][j]["date"]));
                        }
                        dates.sort(); // sort dates in increasing order
                        dates_arr.push(dates);
                        //get max Y axis value by searching for the highest conversion rate
                        let nav = [],
                            width_arr = [];
                        for (let j = 0; j < arr[i]["nav"].length; ++j) {
                            nav.push(arr[i]["nav"][j]["nav"]);
                            width_arr.push(arr[i]["nav"][j]["width"]);
                        }
                        //console.log(nav)
                        let max1 = Math.max.apply(null, nav),
                            max2 = Math.max.apply(null, width_arr);
                        let maxYAxisValue = max1 + max2 / 2;
                        maxYAxisValue_arr.push(maxYAxisValue);
                        let min1 = Math.min.apply(null, nav),
                            min2 = Math.min.apply(null, width_arr);
                        let minYAxisValue = min1 - min2 / 2;
                        minYAxisValue_arr.push(minYAxisValue);
                        //console.log(minYAxisValue)

                        // set the height of both y axis
                        var yFocus = d3.scaleLinear().range([focusChartHeight, 0]);
                        var yContext = d3.scaleLinear().range([0, contextChartHeight]);

                        // set the width of both x axis
                        var xFocus = d3.scaleTime().range([0, chartWidth]);
                        var xContext = d3.scaleTime().range([0, focusChartHeight]);

                        // create both x axis to be rendered
                        var xAxisFocus = d3
                            .axisBottom(xFocus)
                            .ticks(10)
                            .tickFormat(d3.timeFormat("%Y-%m-%d"));

                        xAxisFocus_arr.push(xAxisFocus);
                        var xAxisContext = d3
                            .axisRight(xContext)
                            .ticks(3)
                            .tickFormat(d3.timeFormat("%Y-%m-%d"));
                        xAxisContext_arr.push(xAxisContext);
                        // create the one y axis to be rendered
                        var yAxisFocus = d3.axisLeft(yFocus).ticks(3);
                        yAxisFocus_arr.push(yAxisFocus);
                        //.tickFormat(d => d + "%");

                        // build brush
                        var brush = d3
                            .brushY()
                            .extent([
                                [0, 0],
                                [contextChartHeight, focusChartHeight],
                            ])
                            .on("brush end", function () {
                                if (
                                    d3.event.sourceEvent &&
                                    d3.event.sourceEvent.type === "zoom"
                                )
                                    return; // ignore brush-by-zoom
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                mouseLine_arr[i].attr("opacity", "0");
                                var s = d3.event.selection || xContext_arr[i].range();
                                xFocus_arr[i].domain(
                                    s.map(xContext_arr[i].invert, xContext_arr[i])
                                );
                                focusChartLines_arr[i].selectAll(".line").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav))
                                );
                                focusChartLines_arr[i].selectAll(".line1").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                                );
                                focusChartLines_arr[i].selectAll(".line2").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                                );


                                focusChartLines_arr[i].selectAll(".line3").attr(
                                    "d",
                                    path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 })
                                );

                                for (let key of Object.keys(arr[i]["top10"])) {
                                    treeglyphs_arr[i]
                                        .select(".tree_" + key)
                                        .attr(
                                            "transform",
                                            "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                        );
                                    // .attr(
                                    //     "width",
                                    //     xFocus_arr[i](dates_arr[i][1]) -
                                    //     xFocus_arr[i](dates_arr[i][0])
                                    // );
                                }

                                focus_arr[i].select(".x-axis").call(xAxisFocus_arr[i]);
                                svg_arr[i]
                                    .select(".zoom")
                                    .call(
                                        zoom.transform,
                                        d3.zoomIdentity
                                            .scale(focusChartHeight / (s[1] - s[0]))
                                            .translate(-s[0], 0)
                                    );
                                // brushHandle
                                //     .attr("display", null)
                                //     .attr("transform", (d, i) => "translate(" + [s[i], -contextChartHeight - 20] + ")");
                            });
                        brush_arr.push(brush);
                        // build zoom for the focus chart
                        // as specified in "filter" - zooming in/out can be done by pinching on the trackpad while mouse is over focus chart
                        // zooming in can also be done by double clicking while mouse is over focus chart
                        var zoom = d3
                            .zoom()
                            .scaleExtent([1, Infinity])
                            .translateExtent([
                                [0, 0],
                                [chartWidth, focusChartHeight],
                            ])
                            .extent([
                                [0, 0],
                                [chartWidth, focusChartHeight],
                            ])
                            .on("zoom", function () {
                                if (
                                    d3.event.sourceEvent &&
                                    d3.event.sourceEvent.type === "brush"
                                )
                                    return; // ignore zoom-by-brush
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                mouseLine_arr[i].attr("opacity", "0");
                                var t = d3.event.transform;
                                xFocus_arr[i].domain(t.rescaleX(xContext_arr[i]).domain());
                                focusChartLines_arr[i].selectAll(".line").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav))
                                );
                                focusChartLines_arr[i].selectAll(".line1").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                                );

                                focusChartLines_arr[i].selectAll(".line2").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                                );

                                focusChartLines_arr[i].selectAll(".line3").attr(
                                    "d",
                                    path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 })
                                );

                                for (let key of Object.keys(arr[i]["top10"])) {
                                    treeglyphs_arr[i]
                                        .select(".tree_" + key)
                                        .attr(
                                            "transform",
                                            "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                        );
                                    // .attr(
                                    //     "width",
                                    //     xFocus_arr[i](dates_arr[i][1]) -
                                    //     xFocus_arr[i](dates_arr[i][0])
                                    // );
                                }

                                focus_arr[i].select(".x-axis").call(xAxisFocus_arr[i]);
                                var brushSelection = xContext_arr[i].range().map(t.invertX, t);
                                context_arr[i]
                                    .select(".brush")
                                    .call(brush.move, brushSelection);
                                // brushHandle
                                //     .attr("display", null)
                                //     .attr("transform", (d, i) => "translate(" + [brushSelection[i], -contextChartHeight - 20] + ")");
                            })
                            .filter(
                                () =>
                                    d3.event.ctrlKey ||
                                    d3.event.type === "dblclick" ||
                                    d3.event.type === "mousedown"
                            );
                        zoom_arr.push(zoom);
                        // create a line for focus chart
                        var lineFocus = d3
                            .line()
                            .x((d) => xFocus_arr[i](parseTime(d.date)))
                            .y((d) => yFocus_arr[i](d.nav));
                        lineFocus_arr.push(lineFocus);

                        // create line for context chart
                        var lineContext = d3
                            .line()
                            .x((d) => yContext_arr[i](d.nav))
                            .y((d) => xContext_arr[i](parseTime(d.date)));
                        lineContext_arr.push(lineContext);

                        // es lint disabled here so react won't warn about not using variable "clip"
                        /* eslint-disable */

                        // clip is created so when the focus chart is zoomed in the data lines don't extend past the borders
                        var clip = svg
                            .append("defs")
                            .append("svg:clipPath")
                            .attr("id", "clip_" + _this.tabIndex + "_" + i)
                            .append("svg:rect")
                            .attr("width", chartWidth)
                            .attr("height", focusChartHeight)
                            .attr("x", 0)
                            .attr("y", 0);

                        // append the clip
                        var focusChartLines = svg
                            .append("g")
                            .attr("class", "focus")
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                focusChartMargin.top +
                                ")"
                            )
                            .attr("clip-path", "url(#clip_" + _this.tabIndex + "_" + i + ")");

                        focusChartLines_arr.push(focusChartLines);

                        /* eslint-enable */

                        // create focus chart
                        var focus = svg
                            .append("g")
                            .attr("class", "focus")
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                focusChartMargin.top +
                                ")"
                            );
                        focus_arr.push(focus);

                        var treeglyphs = svg
                            .append("g")
                            .attr("class", "trees_" + i)
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                (focusChartMargin.top + focusChartHeight + 20) +
                                ")"
                            )
                            .attr("clip-path", "url(#clip_" + _this.tabIndex + "_" + i + ")");

                        treeglyphs_arr.push(treeglyphs);
                        // create context chart
                        var context = svg
                            .append("g")
                            .attr("class", "context")
                            .attr(
                                "transform",
                                "translate(" +
                                contextChartMargin.left +
                                "," +
                                contextChartMargin.top +
                                ")"
                            );
                        context_arr.push(context);

                        // add data info to axis
                        xFocus_arr.push(xFocus.domain(d3.extent(dates_arr[i])));
                        yFocus_arr.push(
                            yFocus.domain([minYAxisValue_arr[i], maxYAxisValue_arr[i]])
                        );
                        xContext_arr.push(xContext.domain(d3.extent(dates_arr[i])));
                        yContext_arr.push(yContext.domain(yFocus_arr[i].domain()));

                        // add axis to focus chart
                        focus_arr[i]
                            .append("g")
                            .attr("class", "x-axis")
                            .attr("transform", "translate(0," + focusChartHeight + ")")
                            .call(xAxisFocus_arr[i]);
                        focus_arr[i]
                            .append("g")
                            .attr("class", "y-axis")
                            .call(yAxisFocus_arr[i]);

                        let minFund = Infinity,
                            maxFund = -Infinity;
                        for (let j = 0; j < arr.length; ++j) {
                            for (let key of Object.keys(arr[j]["top10"])) {
                                if (arr[j]["top10"][key][0]["nav_ratio"] == "---") continue;
                                let m = parseFloat(
                                    arr[j]["top10"][key][0]["holding_value"].split(",").join("")
                                );
                                let n = parseFloat(
                                    arr[j]["top10"][key][0]["nav_ratio"].split("%").join()
                                );
                                minFund = Math.min(minFund, m / n);
                                maxFund = Math.max(maxFund, m / n);
                            }
                        }
                        // console.log(parseFloat(arr[0]['top10']["2022-09-30"][0]['holding_value'].split(',').join('')))
                        // console.log(parseFloat("23,982.82"))
                        // console.log(parseFloat(minFund,arr[0]['top10']["2022-09-30"][0]['holding_value']),parseFloat(arr[0]['top10']["2022-09-30"][0]['nav_ratio']))
                        //console.log(i, minFund, maxFund)

                        var treeHeightscale = d3
                            .scaleLinear()
                            .range([1, treeHeight])
                            .domain([Math.sqrt(minFund), Math.sqrt(maxFund)]);
                        //console.log(treeHeightscale(Math.sqrt((parseFloat(minFund, arr[0]['top10']["2022-09-30"][0]['holding_value']) / parseFloat(arr[0]['top10']["2022-09-30"][0]['nav_ratio'])))))
                        for (let key of Object.keys(arr[i]["top10"])) {
                            let bucket = arr[i]["top10"][key];
                            //console.log(bucket)
                            //console.log(xFocus_arr[i](parseTime(key)))
                            let tree = treeglyphs_arr[i]
                                .append("g")
                                .datum({ date: key, data: bucket })
                                .attr("class", "tree_" + key)
                                .attr(
                                    "transform",
                                    "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                );
                            acc = 0;
                            for (let j = 0; j < bucket.length; ++j) {
                                tree
                                    .append("path")
                                    .attr("d", (d, i) => {
                                        acc =
                                            acc +
                                            d3.scaleLinear().range([0, treeHeight]).domain([0, 100])(
                                                parseFloat(d.data[j]["nav_ratio"].split("%").join())
                                            );
                                        let m = parseFloat(
                                            d.data[j]["holding_value"].split(",").join("")
                                        );
                                        let n = parseFloat(
                                            d.data[j]["nav_ratio"].split("%").join()
                                        );

                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 0)
                                            return path({
                                                x0: -17.5,
                                                y0: acc,
                                                x1: 0,
                                                y1:
                                                    (acc / treeHeight) *
                                                    treeHeightscale(Math.sqrt(m / n)),
                                            });
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 1)
                                            return path({
                                                x0: 20,
                                                y0: acc,
                                                x1: 5,
                                                y1:
                                                    (acc / treeHeight) *
                                                    treeHeightscale(Math.sqrt(m / n)),
                                            });
                                    })
                                    .attr("stroke", "black")
                                    .attr("opacity", 0.2)
                                    .attr("fill", "none")
                                    .attr("stroke-width", 2);
                            }
                            tree
                                .append("rect")
                                .attr("width", (d) => {
                                    return 5;
                                    // if (d.data[0]['nav_ratio'] == '---') return 0
                                    // let m = parseFloat(d.data[0]['holding_value'].split(',').join(''))
                                    // let n = parseFloat(d.data[0]['nav_ratio'].split('%').join())
                                    // return treeWidthscale(Math.sqrt(m / n));
                                })
                                .attr("height", (d) => {
                                    if (d.data[0]["nav_ratio"] == "---") return 0;
                                    let m = parseFloat(
                                        d.data[0]["holding_value"].split(",").join("")
                                    );
                                    let n = parseFloat(d.data[0]["nav_ratio"].split("%").join());
                                    return treeHeightscale(Math.sqrt(m / n));
                                })
                                .attr("fill", "#a98274");
                            let acc = 0;
                            let leafColor = ["#10a778", "#fb8c00"]
                            for (let j = 0; j < bucket.length; ++j) {
                                tree
                                    .append("circle")
                                    .attr("transform", (d, i) => {
                                        acc =
                                            acc +
                                            d3.scaleLinear().range([0, treeHeight]).domain([0, 100])(
                                                parseFloat(d.data[j]["nav_ratio"].split("%").join())
                                            );
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 0)
                                            return "translate(-17.5" + "," + acc + ")";
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 1)
                                            return "translate(20" + "," + acc + ")";
                                        return "translate(0,0)";
                                    })
                                    .attr("r", 4)
                                    .attr("fill", (d, i) => {
                                        if (d.data[j]["first_appear"] == true) return leafColor[1]
                                        return leafColor[0]
                                    })
                                    .on("mouseover", function (d) {
                                        tree_tooltip_arr[i].attr("display", null);
                                        var mouse = d3.mouse(this);
                                        //console.log(mouse[0])
                                        var nearestDateXCord =
                                            xFocus_arr[i](parseTime(key)) + mouse[0];

                                        tree_tooltipText_arr[i]
                                            .selectAll(".tree-tooltip-text-line")
                                            .remove();
                                        //focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                        //console.log(xFocus.domain());

                                        let value = JSON.stringify(d.data[j]).replace("{", '').replace("}", '').split(",");

                                        tree_tooltipText_arr[i]
                                            .append("tspan")
                                            .attr("class", "tree-tooltip-text-line")
                                            .attr("x", "5")
                                            .attr("y", "5")
                                            .attr("dy", "14px")
                                            .attr("font-weight", "bold")
                                            .text(`${value[0]}`);
                                        //console.log(tree_tooltipText_arr[i])
                                        for (let k = 1; k < value.length; ++k) {
                                            tree_tooltipText_arr[i]
                                                .append("tspan")
                                                .attr("class", "tree-tooltip-text-line")
                                                .attr("x", "5")
                                                //.attr("y", "5")
                                                .attr("dy", "14px")
                                                .attr("font-weight", "bold")
                                                .text(`${value[k]}`);
                                        }

                                        var tree_tooltipWidth = tree_tooltipText_arr[i]
                                            .node()
                                            .getBBox().width;
                                        var tree_tooltipHeight = tree_tooltipText_arr[i]
                                            .node()
                                            .getBBox().height;
                                        var rectOverlayWidth = rectOverlay_arr[i]
                                            .node()
                                            .getBBox().width;
                                        tree_tooltipBackground_arr[i]
                                            .attr("width", tree_tooltipWidth + 10)
                                            .attr("height", tree_tooltipHeight + 10);

                                        if (
                                            nearestDateXCord + tree_tooltipWidth >=
                                            rectOverlayWidth
                                        ) {
                                            tree_tooltip_arr[i].attr(
                                                "transform",
                                                "translate(" +
                                                (nearestDateXCord - tree_tooltipWidth - 40) +
                                                "," +
                                                mouse[1] +
                                                ")"
                                            );
                                        } else {
                                            tree_tooltip_arr[i].attr(
                                                "transform",
                                                "translate(" +
                                                (nearestDateXCord + 30) +
                                                "," +
                                                mouse[1] +
                                                ")"
                                            );
                                        }
                                        //mouseLine_arr[i].attr("opacity", "1");
                                        tree_tooltip_arr[i].attr("display", null);
                                    })
                                    .on("mouseleave", function () {
                                        //mouseLine_arr[i].attr("opacity", "0");
                                        tree_tooltip_arr[i].attr("display", "none");
                                        //tree_focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                    });
                            }

                            //console.log('here')
                        }

                        // // get list of bucket names
                        // var bucketNames = [];
                        // for (let key of Object.keys(data)) {
                        //     bucketNames.push(key);
                        // }

                        // // match colors to bucket name
                        // var colors = d3
                        //     .scaleOrdinal()
                        //     .domain(bucketNames)
                        //     .range(["#3498db", "#3cab4b", "#e74c3c", "#73169e", "#2ecc71"]);

                        // go through data and create/append lines to both charts

                        //console.log('here')
                        let bucket = arr[i]["nav"];
                        bucket[0].nav = minYAxisValue_arr[i];
                        bucket[0].width = 0;
                        bucket[bucket.length - 1].nav = minYAxisValue_arr[i];
                        bucket[bucket.length - 1].width = 0;

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line1")
                            .attr("fill", "	#ffb74d")
                            .attr("opacity", 1)
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => xFocus_arr[i](parseTime(d.date)))
                                    .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line")
                            .attr("fill", "none")
                            //.attr("stroke", "#69f0ae")
                            .attr("stroke", "#60ad5e")
                            .attr("opacity", 1)
                            .attr("stroke-width", 5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => {
                                        //console.log('here', d)
                                        xFocus_arr[i](parseTime(d.date));
                                    })
                                    .y((d) => yFocus_arr[i](d.nav))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line2")
                            .attr("fill", "white")
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => xFocus_arr[i](parseTime(d.date)))
                                    .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line3")
                            .attr("fill", "white")
                            .attr("stroke", "#ff867c")
                            .attr("stroke-width", 3)
                            .attr("d", path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 }));

                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line1")
                            .attr("fill", "#60ad5e")
                            .attr('opacity', 1)
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav + d.width / 2))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );


                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line")
                            .attr("fill", "none")
                            .attr("stroke", "#60ad5e")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );

                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line2")
                            .attr("fill", "white")
                            //.attr("stroke", "#9be7ff")
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav - d.width / 2))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );


                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line3")
                            .attr("fill", "none")
                            .attr("stroke", "#ff867c")
                            .attr("stroke-width", 3)
                            .attr("d", path({ y0: xContext_arr[i](parseTime(arr[i]["start_time"])), x0: contextChartHeight - 2, y1: xContext_arr[i](parseTime(arr[i]["end_time"])), x1: contextChartHeight - 2 }));

                        // add x axis to context chart (y axis is not needed)
                        context_arr[i]
                            .append("g")
                            .attr("class", "x-axis")
                            .attr("transform", "translate(" + contextChartHeight + ",0)")
                            .call(xAxisContext_arr[i])
                            .selectAll("text")
                            //  .style("text-anchor", "end")
                            //  .attr("dx", "-.8em")
                            //  .attr("dy", ".15em")
                            .attr("transform", "rotate(-30)");

                        // add bush to context chart
                        var contextBrush = context_arr[i]
                            .append("g")
                            .attr("class", "brush")
                            .call(brush);
                        contextBrush_arr.push(contextBrush);

                        // // style brush resize handle
                        // var brushHandlePath = (d) => {
                        //     var e = +(d.type === "e"),
                        //         x = e ? 1 : -1,
                        //         y = contextChartHeight + 10;
                        //     return (
                        //         "M" +
                        //         0.5 * x +
                        //         "," +
                        //         y +
                        //         "A6,6 0 0 " +
                        //         e +
                        //         " " +
                        //         6.5 * x +
                        //         "," +
                        //         (y + 6) +
                        //         "V" +
                        //         (2 * y - 6) +
                        //         "A6,6 0 0 " +
                        //         e +
                        //         " " +
                        //         0.5 * x +
                        //         "," +
                        //         2 * y +
                        //         "Z" +
                        //         "M" +
                        //         2.5 * x +
                        //         "," +
                        //         (y + 8) +
                        //         "V" +
                        //         (2 * y - 8) +
                        //         "M" +
                        //         4.5 * x +
                        //         "," +
                        //         (y + 8) +
                        //         "V" +
                        //         (2 * y - 8)
                        //     );
                        // };

                        // var brushHandle = contextBrush
                        //     .selectAll(".handle--custom")
                        //     .data([{ type: "w" }, { type: "e" }])
                        //     .enter()
                        //     .append("path")
                        //     .attr("class", "handle--custom")
                        //     .attr("stroke", "#000")
                        //     .attr("cursor", "ew-resize")
                        //.attr("d", brushHandlePath);

                        // overlay the zoom area rectangle on top of the focus chart
                        var rectOverlay = svg
                            .append("rect")
                            .attr("cursor", "move")
                            .attr("fill", "none")
                            .attr("pointer-events", "all")
                            .attr("class", "zoom")
                            .attr("width", chartWidth)
                            .attr("height", focusChartHeight)
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                contextChartMargin.top +
                                ")"
                            )
                            .call(zoom)
                            .on("mousemove", function () {
                                tooltip_arr[i].attr("display", null);
                                var mouse = d3.mouse(this);
                                //console.log(mouse[0])
                                var dateOnMouse = xFocus_arr[i].invert(mouse[0]);
                                //console.log(dateOnMouse)
                                //console.log(dates_arr[i], d3.timeFormat("%Y-%m-%d")(dateOnMouse));
                                // var nearestDateIndex = -1;
                                // for (let j = 0; j < dates_arr[i].length; ++j) {
                                //     if (d3.timeFormat("%Y-%m-%d")(dates_arr[i][j]) == d3.timeFormat("%Y-%m-%d")(dateOnMouse)) {
                                //         nearestDateIndex = j
                                //         break
                                //     }

                                // }

                                // if (nearestDateIndex == -1) return
                                // // get the dates on either of the mouse cord
                                // var d0 = new Date(dates_arr[i][nearestDateIndex - 1]);
                                // var d1 = new Date(dates_arr[i][nearestDateIndex]);
                                // console.log(d0, d1,dateOnMouse)
                                // var closestDate;
                                // if (d0 < xFocus_arr[i].domain()[0]) {
                                //     closestDate = d1;
                                // } else if (d1 > xFocus_arr[i].domain()[1]) {
                                //     closestDate = d0;
                                // } else {
                                //     // decide which date is closest to the mouse
                                //     closestDate = dateOnMouse - d0 > d1 - dateOnMouse ? d1 : d0;
                                // }

                                //var nearestDateYValues = groupValuesByX[closestDate];
                                var nearestDateXCord = xFocus_arr[i](new Date(dateOnMouse));
                                //console.log(nearestDateXCord)

                                mouseLine_arr[i]
                                    .attr("d", `M ${nearestDateXCord} 0 V ${focusChartHeight}`)
                                    .attr("opacity", 0.3);
                                //console.log(mouseLine_arr[i])
                                tooltipText_arr[i].selectAll(".tooltip-text-line").remove();
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                //console.log(xFocus.domain());
                                var formatTime = d3.timeFormat("%Y-%m-%d");
                                let curr_date = formatTime(dateOnMouse);
                                let value = undefined;
                                for (let j = 0; j < arr[i]["nav"].length; ++j) {
                                    if (arr[i]["nav"][j]["date"] == curr_date) {
                                        value = arr[i]["nav"][j]["nav"];
                                    }
                                }
                                tooltipText_arr[i]
                                    .append("tspan")
                                    .attr("class", "tooltip-text-line")
                                    .attr("x", "5")
                                    .attr("y", "5")
                                    .attr("dy", "13px")
                                    .attr("font-weight", "bold")
                                    .text(`${value}`);
                                tooltipText_arr[i]
                                    .append("tspan")
                                    .attr("class", "tooltip-text-line")
                                    .attr("x", "5")
                                    // .attr("y", "5")
                                    .attr("dy", "13px")
                                    .attr("font-weight", "bold")
                                    .text(`${curr_date}`);

                                focus_arr[i]
                                    .append("circle")
                                    .attr("class", "tooltip-line-circles")
                                    .attr("r", 5)
                                    .attr("fill", "black")
                                    .attr("opacity", 0.3)
                                    .attr("cx", nearestDateXCord)
                                    .attr("cy", 0);

                                // tooltipText_arr[i]
                                //     .append("tspan")
                                //     .attr("class", "tooltip-text-line")
                                //     .attr("x", "5")
                                //     .attr("dy", `14px`)
                                //     //.attr("fill", colors(key))
                                //     .text(`${value.toFixed(2)}`);

                                var tooltipWidth = tooltipText_arr[i].node().getBBox().width;
                                var tooltipHeight = tooltipText_arr[i].node().getBBox().height;
                                var rectOverlayWidth = rectOverlay_arr[i]
                                    .node()
                                    .getBBox().width;
                                tooltipBackground_arr[i]
                                    .attr("width", tooltipWidth + 10)
                                    .attr("height", tooltipHeight + 10);
                                if (nearestDateXCord + tooltipWidth >= rectOverlayWidth) {
                                    tooltip_arr[i].attr(
                                        "transform",
                                        "translate(" +
                                        (nearestDateXCord - tooltipWidth - 20) +
                                        "," +
                                        mouse[1] +
                                        ")"
                                    );
                                } else {
                                    tooltip_arr[i].attr(
                                        "transform",
                                        "translate(" +
                                        (nearestDateXCord + 10) +
                                        "," +
                                        mouse[1] +
                                        ")"
                                    );
                                }
                            })
                            .on("mouseover", function () {
                                mouseLine_arr[i].attr("opacity", "1");
                                tooltip_arr[i].attr("display", null);
                            })
                            .on("mouseout", function () {
                                mouseLine_arr[i].attr("opacity", "0");
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                            });
                        rectOverlay_arr.push(rectOverlay);

                        var mouseLine = focus_arr[i]
                            .append("path") // create vertical line to follow mouse
                            .attr("class", "mouse-line")
                            .attr("stroke", "#303030")
                            .attr("stroke-width", 2)
                            .attr("opacity", "0");
                        mouseLine_arr.push(mouseLine);

                        var tooltip = focus_arr[i]
                            .append("g")
                            .attr("class", "tooltip-wrapper")
                            .attr("display", "none");
                        tooltip_arr.push(tooltip);

                        var tooltipBackground = tooltip
                            .append("rect")
                            .attr("fill", "#e8e8e8")
                            .attr("opacity", 0.6);
                        tooltipBackground_arr.push(tooltipBackground);

                        var tooltipText = tooltip_arr[i].append("text");
                        tooltipText_arr.push(tooltipText);
                        // tree
                        var tree_tooltip = treeglyphs_arr[i]
                            .append("g")
                            .attr("class", "tree-tooltip-wrapper")
                            .attr("display", "none");
                        tree_tooltip_arr.push(tree_tooltip);

                        var tree_tooltipBackground = tree_tooltip
                            .append("rect")
                            .attr("fill", "#e8e8e8")
                            .attr("opacity", 0.6);
                        tree_tooltipBackground_arr.push(tree_tooltipBackground);

                        var tree_tooltipText = tree_tooltip_arr[i].append("text");
                        tree_tooltipText_arr.push(tree_tooltipText);

                        contextBrush_arr[i].call(brush.move, [focusChartHeight / 4, focusChartHeight / 2]);

                        // focus chart x label
                        focus_arr[i]
                            .append("text")
                            .attr(
                                "transform",
                                "translate(" +
                                chartWidth / 2 +
                                " ," +
                                (focusChartHeight + focusChartMargin.top + 25) +
                                ")"
                            )
                            .style("text-anchor", "middle")
                            .style("font-size", "18px")
                        //.text("Time (UTC)");

                        // focus chart y label
                        focus_arr[i]
                            .append("text")
                            .attr("text-anchor", "middle")
                            // .attr(
                            //     "transform",
                            //     "translate(" +
                            //     (-focusChartMargin.left + 20) +
                            //     "," +
                            //     focusChartHeight / 2 +
                            //     ")rotate(-90)"
                            // )
                            .attr('transform', 'translate(40,0)')
                            .style("font-size", "24px")
                            .text(arr[i]["code"])
                            .on('click', function () {
                                _this.$myBus.$emit('clicked_fund', { name: _this.selectedRows[0]['name'], fund: arr[i] })
                            });
                    }
                });
        },
        test() {
            let _this = this;
            fetch("http://127.0.0.1:2001/prediction")
                .then((data) => {
                    return data.json();
                })
                .then((data) => {
                    _this.handleTabsEdit()
                    return data.data; //same
                })
                .then((arr) => {
                    console.log(arr);
                    function path(d) {
                        return d3.linkHorizontal()({
                            source: [d.x0, d.y0],
                            target: [d.x1, d.y1],
                        });
                    }
                    let tooltip_arr = [],
                        focus_arr = [],
                        mouseLine_arr = [],
                        xContext_arr = [],
                        yContext_arr = [],
                        xFocus_arr = [],
                        yFocus_arr = [],
                        focusChartLines_arr = [],
                        svg_arr = [],
                        xAxisFocus_arr = [],
                        xAxisContext_arr = [],
                        yAxisFocus_arr = [],
                        lineFocus_arr = [],
                        lineContext_arr = [],
                        context_arr = [],
                        contextBrush_arr = [],
                        tooltipBackground_arr = [],
                        tooltipText_arr = [],
                        dates_arr = [],
                        rectOverlay_arr = [],
                        maxYAxisValue_arr = [],
                        minYAxisValue_arr = [],
                        zoom_arr = [],
                        brush_arr = [],
                        zoomed_arr = [],
                        brushed_arr = [],
                        focusMouseMove_arr = [],
                        focusMouseOver_arr = [],
                        focusMouseOut_arr = [],
                        focusChartLines_arr1 = [],
                        treeglyphs_arr = [],
                        maxFund_arr = [],
                        minFund_arr = [],
                        tree_tooltip_arr = [],
                        tree_tooltipBackground_arr = [],
                        tree_tooltipText_arr = [];
                    let tab = d3
                        .select(".prediction_wrapper #pane-" + _this.tabIndex)
                        .append("div")
                        .attr("class", "prediction")
                    //.attr('height',670)
                    // .attr("overflow-y", "auto")
                    // .attr("overflow-x", "hidden")
                    for (let i = 0; i < arr.length; ++i) {
                        var width = 1400,
                            height = 200,
                            treeHeight = 150;
                        var svg = tab
                            .append("div")
                            .attr("class", "chart")
                            .attr("style", " width:1420px; border-top: solid; border-color:rgba(0,0,0,0.3); border-width:3px;padding:10px; border-radius:20px")
                            .append("svg")
                            .attr("width", width)
                            .attr("height", height + treeHeight)
                            .attr("class", "chart_" + i);
                        svg_arr.push(svg);
                        /*
                                                Brush & Zoom area chart block to work with mulit-line charts.
                                                Combining d3-brush and d3-zoom to implement Focus + Context.
                                                
                                                The focus chart is the main larger one where the zooming occurs.
                                                The context chart is the smaller one below where the brush is used to specify a focused area.
                                                */

                        // sets margins for both charts
                        var focusChartMargin = {
                            top: 20,
                            right: 100,
                            bottom: 20,
                            left: 60,
                        };
                        var contextChartMargin = {
                            top: 20,
                            right: 75,
                            bottom: 20,
                            left: 1300,
                        };

                        // width of both charts
                        var chartWidth =
                            width - focusChartMargin.left - focusChartMargin.right;

                        // height of either chart
                        var focusChartHeight =
                            height - focusChartMargin.top - focusChartMargin.bottom;
                        var contextChartHeight =
                            width - contextChartMargin.left - contextChartMargin.right;
                        // bootstraps the d3 parent selection
                        svg
                            .append("svg")
                            .attr(
                                "width",
                                chartWidth + focusChartMargin.left + focusChartMargin.right
                            )
                            .attr(
                                "height",
                                focusChartHeight +
                                focusChartMargin.top +
                                focusChartMargin.bottom +
                                treeHeight
                            )
                            .append("g")
                            .attr("transform", "translate(" + focusChartMargin.left + ",0)")
                            .attr("overflow", "visible");

                        // function to parse date field
                        var parseTime = d3.timeParse("%Y-%m-%d");
                        //console.log(parseTime)
                        // group all dates to get range for x axis later
                        var dates = [];
                        // group y axis values (value) of all lines to x axis (key)
                        var groupValuesByX = {};
                        for (let j = 0; j < arr[i]["nav"].length; ++j) {
                            dates.push(parseTime(arr[i]["nav"][j]["date"]));
                        }
                        dates.sort(); // sort dates in increasing order
                        dates_arr.push(dates);
                        //get max Y axis value by searching for the highest conversion rate
                        let nav = [],
                            width_arr = [];
                        for (let j = 0; j < arr[i]["nav"].length; ++j) {
                            nav.push(arr[i]["nav"][j]["nav"]);
                            width_arr.push(arr[i]["nav"][j]["width"]);
                        }
                        //console.log(nav)
                        let max1 = Math.max.apply(null, nav),
                            max2 = Math.max.apply(null, width_arr);
                        let maxYAxisValue = max1 + max2 / 2;
                        maxYAxisValue_arr.push(maxYAxisValue);
                        let min1 = Math.min.apply(null, nav),
                            min2 = Math.min.apply(null, width_arr);
                        let minYAxisValue = min1 - min2 / 2;
                        minYAxisValue_arr.push(minYAxisValue);
                        //console.log(minYAxisValue)

                        // set the height of both y axis
                        var yFocus = d3.scaleLinear().range([focusChartHeight, 0]);
                        var yContext = d3.scaleLinear().range([0, contextChartHeight]);

                        // set the width of both x axis
                        var xFocus = d3.scaleTime().range([0, chartWidth]);
                        var xContext = d3.scaleTime().range([0, focusChartHeight]);

                        // create both x axis to be rendered
                        var xAxisFocus = d3
                            .axisBottom(xFocus)
                            .ticks(10)
                            .tickFormat(d3.timeFormat("%Y-%m-%d"));

                        xAxisFocus_arr.push(xAxisFocus);
                        var xAxisContext = d3
                            .axisRight(xContext)
                            .ticks(3)
                            .tickFormat(d3.timeFormat("%Y-%m-%d"));
                        xAxisContext_arr.push(xAxisContext);
                        // create the one y axis to be rendered
                        var yAxisFocus = d3.axisLeft(yFocus).ticks(3);
                        yAxisFocus_arr.push(yAxisFocus);
                        //.tickFormat(d => d + "%");

                        // build brush
                        var brush = d3
                            .brushY()
                            .extent([
                                [0, 0],
                                [contextChartHeight, focusChartHeight],
                            ])
                            .on("brush end", function () {
                                if (
                                    d3.event.sourceEvent &&
                                    d3.event.sourceEvent.type === "zoom"
                                )
                                    return; // ignore brush-by-zoom
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                mouseLine_arr[i].attr("opacity", "0");
                                var s = d3.event.selection || xContext_arr[i].range();
                                xFocus_arr[i].domain(
                                    s.map(xContext_arr[i].invert, xContext_arr[i])
                                );
                                focusChartLines_arr[i].selectAll(".line").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav))
                                );
                                focusChartLines_arr[i].selectAll(".line1").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                                );
                                focusChartLines_arr[i].selectAll(".line2").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                                );


                                focusChartLines_arr[i].selectAll(".line3").attr(
                                    "d",
                                    path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 })
                                );

                                for (let key of Object.keys(arr[i]["top10"])) {
                                    treeglyphs_arr[i]
                                        .select(".tree_" + key)
                                        .attr(
                                            "transform",
                                            "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                        );
                                    // .attr(
                                    //     "width",
                                    //     xFocus_arr[i](dates_arr[i][1]) -
                                    //     xFocus_arr[i](dates_arr[i][0])
                                    // );
                                }

                                focus_arr[i].select(".x-axis").call(xAxisFocus_arr[i]);
                                svg_arr[i]
                                    .select(".zoom")
                                    .call(
                                        zoom.transform,
                                        d3.zoomIdentity
                                            .scale(focusChartHeight / (s[1] - s[0]))
                                            .translate(-s[0], 0)
                                    );
                                // brushHandle
                                //     .attr("display", null)
                                //     .attr("transform", (d, i) => "translate(" + [s[i], -contextChartHeight - 20] + ")");
                            });
                        brush_arr.push(brush);
                        // build zoom for the focus chart
                        // as specified in "filter" - zooming in/out can be done by pinching on the trackpad while mouse is over focus chart
                        // zooming in can also be done by double clicking while mouse is over focus chart
                        var zoom = d3
                            .zoom()
                            .scaleExtent([1, Infinity])
                            .translateExtent([
                                [0, 0],
                                [chartWidth, focusChartHeight],
                            ])
                            .extent([
                                [0, 0],
                                [chartWidth, focusChartHeight],
                            ])
                            .on("zoom", function () {
                                if (
                                    d3.event.sourceEvent &&
                                    d3.event.sourceEvent.type === "brush"
                                )
                                    return; // ignore zoom-by-brush
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                mouseLine_arr[i].attr("opacity", "0");
                                var t = d3.event.transform;
                                xFocus_arr[i].domain(t.rescaleX(xContext_arr[i]).domain());
                                focusChartLines_arr[i].selectAll(".line").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav))
                                );
                                focusChartLines_arr[i].selectAll(".line1").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                                );

                                focusChartLines_arr[i].selectAll(".line2").attr(
                                    "d",
                                    d3
                                        .line()
                                        .x((d) => xFocus_arr[i](parseTime(d.date)))
                                        .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                                );

                                focusChartLines_arr[i].selectAll(".line3").attr(
                                    "d",
                                    path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 })
                                );

                                for (let key of Object.keys(arr[i]["top10"])) {
                                    treeglyphs_arr[i]
                                        .select(".tree_" + key)
                                        .attr(
                                            "transform",
                                            "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                        );
                                    // .attr(
                                    //     "width",
                                    //     xFocus_arr[i](dates_arr[i][1]) -
                                    //     xFocus_arr[i](dates_arr[i][0])
                                    // );
                                }

                                focus_arr[i].select(".x-axis").call(xAxisFocus_arr[i]);
                                var brushSelection = xContext_arr[i].range().map(t.invertX, t);
                                context_arr[i]
                                    .select(".brush")
                                    .call(brush.move, brushSelection);
                                // brushHandle
                                //     .attr("display", null)
                                //     .attr("transform", (d, i) => "translate(" + [brushSelection[i], -contextChartHeight - 20] + ")");
                            })
                            .filter(
                                () =>
                                    d3.event.ctrlKey ||
                                    d3.event.type === "dblclick" ||
                                    d3.event.type === "mousedown"
                            );
                        zoom_arr.push(zoom);
                        // create a line for focus chart
                        var lineFocus = d3
                            .line()
                            .x((d) => xFocus_arr[i](parseTime(d.date)))
                            .y((d) => yFocus_arr[i](d.nav));
                        lineFocus_arr.push(lineFocus);

                        // create line for context chart
                        var lineContext = d3
                            .line()
                            .x((d) => yContext_arr[i](d.nav))
                            .y((d) => xContext_arr[i](parseTime(d.date)));
                        lineContext_arr.push(lineContext);

                        // es lint disabled here so react won't warn about not using variable "clip"
                        /* eslint-disable */

                        // clip is created so when the focus chart is zoomed in the data lines don't extend past the borders
                        var clip = svg
                            .append("defs")
                            .append("svg:clipPath")
                            .attr("id", "clip_" + _this.tabIndex + "_" + i)
                            .append("svg:rect")
                            .attr("width", chartWidth)
                            .attr("height", focusChartHeight)
                            .attr("x", 0)
                            .attr("y", 0);

                        // append the clip
                        var focusChartLines = svg
                            .append("g")
                            .attr("class", "focus")
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                focusChartMargin.top +
                                ")"
                            )
                            .attr("clip-path", "url(#clip_" + _this.tabIndex + "_" + i + ")");

                        focusChartLines_arr.push(focusChartLines);

                        /* eslint-enable */

                        // create focus chart
                        var focus = svg
                            .append("g")
                            .attr("class", "focus")
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                focusChartMargin.top +
                                ")"
                            );
                        focus_arr.push(focus);

                        var treeglyphs = svg
                            .append("g")
                            .attr("class", "trees_" + i)
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                (focusChartMargin.top + focusChartHeight + 20) +
                                ")"
                            )
                            .attr("clip-path", "url(#clip_" + _this.tabIndex + "_" + i + ")");

                        treeglyphs_arr.push(treeglyphs);
                        // create context chart
                        var context = svg
                            .append("g")
                            .attr("class", "context")
                            .attr(
                                "transform",
                                "translate(" +
                                contextChartMargin.left +
                                "," +
                                contextChartMargin.top +
                                ")"
                            );
                        context_arr.push(context);

                        // add data info to axis
                        xFocus_arr.push(xFocus.domain(d3.extent(dates_arr[i])));
                        yFocus_arr.push(
                            yFocus.domain([minYAxisValue_arr[i], maxYAxisValue_arr[i]])
                        );
                        xContext_arr.push(xContext.domain(d3.extent(dates_arr[i])));
                        yContext_arr.push(yContext.domain(yFocus_arr[i].domain()));

                        // add axis to focus chart
                        focus_arr[i]
                            .append("g")
                            .attr("class", "x-axis")
                            .attr("transform", "translate(0," + focusChartHeight + ")")
                            .call(xAxisFocus_arr[i]);
                        focus_arr[i]
                            .append("g")
                            .attr("class", "y-axis")
                            .call(yAxisFocus_arr[i]);

                        let minFund = Infinity,
                            maxFund = -Infinity;
                        for (let j = 0; j < arr.length; ++j) {
                            for (let key of Object.keys(arr[j]["top10"])) {
                                if (arr[j]["top10"][key][0]["nav_ratio"] == "---") continue;
                                let m = parseFloat(
                                    arr[j]["top10"][key][0]["holding_value"].split(",").join("")
                                );
                                let n = parseFloat(
                                    arr[j]["top10"][key][0]["nav_ratio"].split("%").join()
                                );
                                minFund = Math.min(minFund, m / n);
                                maxFund = Math.max(maxFund, m / n);
                            }
                        }
                        // console.log(parseFloat(arr[0]['top10']["2022-09-30"][0]['holding_value'].split(',').join('')))
                        // console.log(parseFloat("23,982.82"))
                        // console.log(parseFloat(minFund,arr[0]['top10']["2022-09-30"][0]['holding_value']),parseFloat(arr[0]['top10']["2022-09-30"][0]['nav_ratio']))
                        //console.log(i, minFund, maxFund)

                        var treeHeightscale = d3
                            .scaleLinear()
                            .range([1, treeHeight])
                            .domain([Math.sqrt(minFund), Math.sqrt(maxFund)]);
                        //console.log(treeHeightscale(Math.sqrt((parseFloat(minFund, arr[0]['top10']["2022-09-30"][0]['holding_value']) / parseFloat(arr[0]['top10']["2022-09-30"][0]['nav_ratio'])))))
                        for (let key of Object.keys(arr[i]["top10"])) {
                            let bucket = arr[i]["top10"][key];
                            //console.log(bucket)
                            //console.log(xFocus_arr[i](parseTime(key)))
                            let tree = treeglyphs_arr[i]
                                .append("g")
                                .datum({ date: key, data: bucket })
                                .attr("class", "tree_" + key)
                                .attr(
                                    "transform",
                                    "translate(" + xFocus_arr[i](parseTime(key)) + ",0)"
                                );

                            acc = 0;
                            for (let j = 0; j < bucket.length; ++j) {
                                tree
                                    .append("path")
                                    .attr("d", (d, i) => {
                                        acc =
                                            acc +
                                            d3.scaleLinear().range([0, treeHeight]).domain([0, 100])(
                                                parseFloat(d.data[j]["nav_ratio"].split("%").join())
                                            );
                                        let m = parseFloat(
                                            d.data[j]["holding_value"].split(",").join("")
                                        );
                                        let n = parseFloat(
                                            d.data[j]["nav_ratio"].split("%").join()
                                        );

                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 0)
                                            return path({
                                                x0: -17.5,
                                                y0: acc,
                                                x1: 0,
                                                y1:
                                                    (acc / treeHeight) *
                                                    treeHeightscale(Math.sqrt(m / n)),
                                            });
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 1)
                                            return path({
                                                x0: 20,
                                                y0: acc,
                                                x1: 5,
                                                y1:
                                                    (acc / treeHeight) *
                                                    treeHeightscale(Math.sqrt(m / n)),
                                            });
                                    })
                                    .attr("stroke", "black")
                                    .attr("opacity", 0.2)
                                    .attr("fill", "none")
                                    .attr("stroke-width", 2);
                            }

                            tree
                                .append("rect")
                                .attr("width", (d) => {
                                    return 5;
                                    // if (d.data[0]['nav_ratio'] == '---') return 0
                                    // let m = parseFloat(d.data[0]['holding_value'].split(',').join(''))
                                    // let n = parseFloat(d.data[0]['nav_ratio'].split('%').join())
                                    // return treeWidthscale(Math.sqrt(m / n));
                                })
                                .attr("height", (d) => {
                                    if (d.data[0]["nav_ratio"] == "---") return 0;
                                    let m = parseFloat(
                                        d.data[0]["holding_value"].split(",").join("")
                                    );
                                    let n = parseFloat(d.data[0]["nav_ratio"].split("%").join());
                                    return treeHeightscale(Math.sqrt(m / n));
                                })
                                .attr("fill", "#a98274");
                            let acc = 0;
                            let leafColor = ["#10a778", "#fb8c00"]
                            for (let j = 0; j < bucket.length; ++j) {
                                tree
                                    .append("circle")
                                    .attr("transform", (d, i) => {
                                        acc =
                                            acc +
                                            d3.scaleLinear().range([0, treeHeight]).domain([0, 100])(
                                                parseFloat(d.data[j]["nav_ratio"].split("%").join())
                                            );
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 0)
                                            return "translate(-17.5" + "," + acc + ")";
                                        if (d.data[j]["nav_ratio"] != "---" && j % 2 == 1)
                                            return "translate(20" + "," + acc + ")";
                                        return "translate(0,0)";
                                    })
                                    .attr("r", 4)
                                    .attr("fill", (d, i) => {
                                        if (d.data[j]["first_appear"] == true) return leafColor[1]
                                        return leafColor[0]
                                    })
                                    .on("mouseover", function (d) {
                                        tree_tooltip_arr[i].attr("display", null);
                                        var mouse = d3.mouse(this);
                                        //console.log(mouse[0])
                                        var nearestDateXCord =
                                            xFocus_arr[i](parseTime(key)) + mouse[0];

                                        tree_tooltipText_arr[i]
                                            .selectAll(".tree-tooltip-text-line")
                                            .remove();
                                        //focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                        //console.log(xFocus.domain());

                                        let value = JSON.stringify(d.data[j]).replace("{", '').replace("}", '').split(",");

                                        tree_tooltipText_arr[i]
                                            .append("tspan")
                                            .attr("class", "tree-tooltip-text-line")
                                            .attr("x", "5")
                                            .attr("y", "5")
                                            .attr("dy", "14px")
                                            .attr("font-weight", "bold")
                                            .text(`${value[0]}`);
                                        //console.log(tree_tooltipText_arr[i])
                                        for (let k = 1; k < value.length; ++k) {
                                            tree_tooltipText_arr[i]
                                                .append("tspan")
                                                .attr("class", "tree-tooltip-text-line")
                                                .attr("x", "5")
                                                //.attr("y", "5")
                                                .attr("dy", "14px")
                                                .attr("font-weight", "bold")
                                                .text(`${value[k]}`);
                                        }

                                        var tree_tooltipWidth = tree_tooltipText_arr[i]
                                            .node()
                                            .getBBox().width;
                                        var tree_tooltipHeight = tree_tooltipText_arr[i]
                                            .node()
                                            .getBBox().height;
                                        var rectOverlayWidth = rectOverlay_arr[i]
                                            .node()
                                            .getBBox().width;
                                        tree_tooltipBackground_arr[i]
                                            .attr("width", tree_tooltipWidth + 10)
                                            .attr("height", tree_tooltipHeight + 10);

                                        if (
                                            nearestDateXCord + tree_tooltipWidth >=
                                            rectOverlayWidth
                                        ) {
                                            tree_tooltip_arr[i].attr(
                                                "transform",
                                                "translate(" +
                                                (nearestDateXCord - tree_tooltipWidth - 40) +
                                                "," +
                                                mouse[1] +
                                                ")"
                                            );
                                        } else {
                                            tree_tooltip_arr[i].attr(
                                                "transform",
                                                "translate(" +
                                                (nearestDateXCord + 30) +
                                                "," +
                                                mouse[1] +
                                                ")"
                                            );
                                        }
                                        //mouseLine_arr[i].attr("opacity", "1");
                                        tree_tooltip_arr[i].attr("display", null);
                                    })
                                    .on("mouseleave", function () {
                                        //mouseLine_arr[i].attr("opacity", "0");
                                        tree_tooltip_arr[i].attr("display", "none");
                                        //tree_focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                    });
                            }

                            //console.log('here')
                        }

                        // // get list of bucket names
                        // var bucketNames = [];
                        // for (let key of Object.keys(data)) {
                        //     bucketNames.push(key);
                        // }

                        // // match colors to bucket name
                        // var colors = d3
                        //     .scaleOrdinal()
                        //     .domain(bucketNames)
                        //     .range(["#3498db", "#3cab4b", "#e74c3c", "#73169e", "#2ecc71"]);

                        // go through data and create/append lines to both charts

                        //console.log('here')
                        let bucket = arr[i]["nav"];
                        bucket[0].nav = minYAxisValue_arr[i];
                        bucket[0].width = 0;
                        bucket[bucket.length - 1].nav = minYAxisValue_arr[i];
                        bucket[bucket.length - 1].width = 0;

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line1")
                            .attr("fill", "	#ffb74d")
                            .attr("opacity", 1)
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => xFocus_arr[i](parseTime(d.date)))
                                    .y((d) => yFocus_arr[i](d.nav + d.width / 2))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line")
                            .attr("fill", "none")
                            //.attr("stroke", "#69f0ae")
                            .attr("stroke", "#60ad5e")
                            .attr("opacity", 1)
                            .attr("stroke-width", 5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => {
                                        //console.log('here', d)
                                        xFocus_arr[i](parseTime(d.date));
                                    })
                                    .y((d) => yFocus_arr[i](d.nav))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line2")
                            .attr("fill", "white")
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => xFocus_arr[i](parseTime(d.date)))
                                    .y((d) => yFocus_arr[i](d.nav - d.width / 2))
                            );

                        focusChartLines_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("class", "line3")
                            .attr("fill", "white")
                            .attr("stroke", "#ff867c")
                            .attr("stroke-width", 3)
                            .attr("d", path({ x0: xFocus_arr[i](parseTime(arr[i]["start_time"])), y0: focusChartHeight - 2, x1: xFocus_arr[i](parseTime(arr[i]["end_time"])), y1: focusChartHeight - 2 }));

                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line1")
                            .attr("fill", "#60ad5e")
                            .attr('opacity', 1)
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav + d.width / 2))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );


                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line")
                            .attr("fill", "none")
                            .attr("stroke", "#60ad5e")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );

                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line2")
                            .attr("fill", "white")
                            //.attr("stroke", "#9be7ff")
                            .attr("stroke", "none")
                            .attr("stroke-width", 1.5)
                            .attr(
                                "d",
                                d3
                                    .line()
                                    .x((d) => yContext_arr[i](d.nav - d.width / 2))
                                    .y((d) => xContext_arr[i](parseTime(d.date)))
                            );


                        context_arr[i]
                            .append("path")
                            .datum(bucket)
                            .attr("transform", "translate(0,0)")
                            .attr("class", "line3")
                            .attr("fill", "none")
                            .attr("stroke", "#ff867c")
                            .attr("stroke-width", 3)
                            .attr("d", path({ y0: xContext_arr[i](parseTime(arr[i]["start_time"])), x0: contextChartHeight - 2, y1: xContext_arr[i](parseTime(arr[i]["end_time"])), x1: contextChartHeight - 2 }));

                        // add x axis to context chart (y axis is not needed)
                        context_arr[i]
                            .append("g")
                            .attr("class", "x-axis")
                            .attr("transform", "translate(" + contextChartHeight + ",0)")
                            .call(xAxisContext_arr[i])
                            .selectAll("text")
                            //  .style("text-anchor", "end")
                            //  .attr("dx", "-.8em")
                            //  .attr("dy", ".15em")
                            .attr("transform", "rotate(-30)");

                        // add bush to context chart
                        var contextBrush = context_arr[i]
                            .append("g")
                            .attr("class", "brush")
                            .call(brush);
                        contextBrush_arr.push(contextBrush);

                        // // style brush resize handle
                        // var brushHandlePath = (d) => {
                        //     var e = +(d.type === "e"),
                        //         x = e ? 1 : -1,
                        //         y = contextChartHeight + 10;
                        //     return (
                        //         "M" +
                        //         0.5 * x +
                        //         "," +
                        //         y +
                        //         "A6,6 0 0 " +
                        //         e +
                        //         " " +
                        //         6.5 * x +
                        //         "," +
                        //         (y + 6) +
                        //         "V" +
                        //         (2 * y - 6) +
                        //         "A6,6 0 0 " +
                        //         e +
                        //         " " +
                        //         0.5 * x +
                        //         "," +
                        //         2 * y +
                        //         "Z" +
                        //         "M" +
                        //         2.5 * x +
                        //         "," +
                        //         (y + 8) +
                        //         "V" +
                        //         (2 * y - 8) +
                        //         "M" +
                        //         4.5 * x +
                        //         "," +
                        //         (y + 8) +
                        //         "V" +
                        //         (2 * y - 8)
                        //     );
                        // };

                        // var brushHandle = contextBrush
                        //     .selectAll(".handle--custom")
                        //     .data([{ type: "w" }, { type: "e" }])
                        //     .enter()
                        //     .append("path")
                        //     .attr("class", "handle--custom")
                        //     .attr("stroke", "#000")
                        //     .attr("cursor", "ew-resize")
                        //.attr("d", brushHandlePath);

                        // overlay the zoom area rectangle on top of the focus chart
                        var rectOverlay = svg
                            .append("rect")
                            .attr("cursor", "move")
                            .attr("fill", "none")
                            .attr("pointer-events", "all")
                            .attr("class", "zoom")
                            .attr("width", chartWidth)
                            .attr("height", focusChartHeight)
                            .attr(
                                "transform",
                                "translate(" +
                                focusChartMargin.left +
                                "," +
                                contextChartMargin.top +
                                ")"
                            )
                            .call(zoom)
                            .on("mousemove", function () {
                                tooltip_arr[i].attr("display", null);
                                var mouse = d3.mouse(this);
                                //console.log(mouse[0])
                                var dateOnMouse = xFocus_arr[i].invert(mouse[0]);
                                //console.log(dateOnMouse)
                                //console.log(dates_arr[i], d3.timeFormat("%Y-%m-%d")(dateOnMouse));
                                // var nearestDateIndex = -1;
                                // for (let j = 0; j < dates_arr[i].length; ++j) {
                                //     if (d3.timeFormat("%Y-%m-%d")(dates_arr[i][j]) == d3.timeFormat("%Y-%m-%d")(dateOnMouse)) {
                                //         nearestDateIndex = j
                                //         break
                                //     }

                                // }

                                // if (nearestDateIndex == -1) return
                                // // get the dates on either of the mouse cord
                                // var d0 = new Date(dates_arr[i][nearestDateIndex - 1]);
                                // var d1 = new Date(dates_arr[i][nearestDateIndex]);
                                // console.log(d0, d1,dateOnMouse)
                                // var closestDate;
                                // if (d0 < xFocus_arr[i].domain()[0]) {
                                //     closestDate = d1;
                                // } else if (d1 > xFocus_arr[i].domain()[1]) {
                                //     closestDate = d0;
                                // } else {
                                //     // decide which date is closest to the mouse
                                //     closestDate = dateOnMouse - d0 > d1 - dateOnMouse ? d1 : d0;
                                // }

                                //var nearestDateYValues = groupValuesByX[closestDate];
                                var nearestDateXCord = xFocus_arr[i](new Date(dateOnMouse));
                                //console.log(nearestDateXCord)

                                mouseLine_arr[i]
                                    .attr("d", `M ${nearestDateXCord} 0 V ${focusChartHeight}`)
                                    .attr("opacity", 0.3);
                                //console.log(mouseLine_arr[i])
                                tooltipText_arr[i].selectAll(".tooltip-text-line").remove();
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                                //console.log(xFocus.domain());
                                var formatTime = d3.timeFormat("%Y-%m-%d");
                                let curr_date = formatTime(dateOnMouse);
                                let value = undefined;
                                for (let j = 0; j < arr[i]["nav"].length; ++j) {
                                    if (arr[i]["nav"][j]["date"] == curr_date) {
                                        value = arr[i]["nav"][j]["nav"];
                                    }
                                }
                                tooltipText_arr[i]
                                    .append("tspan")
                                    .attr("class", "tooltip-text-line")
                                    .attr("x", "5")
                                    .attr("y", "5")
                                    .attr("dy", "13px")
                                    .attr("font-weight", "bold")
                                    .text(`${value}`);
                                tooltipText_arr[i]
                                    .append("tspan")
                                    .attr("class", "tooltip-text-line")
                                    .attr("x", "5")
                                    // .attr("y", "5")
                                    .attr("dy", "13px")
                                    .attr("font-weight", "bold")
                                    .text(`${curr_date}`);

                                focus_arr[i]
                                    .append("circle")
                                    .attr("class", "tooltip-line-circles")
                                    .attr("r", 5)
                                    .attr("fill", "black")
                                    .attr("opacity", 0.3)
                                    .attr("cx", nearestDateXCord)
                                    .attr("cy", 0);

                                // tooltipText_arr[i]
                                //     .append("tspan")
                                //     .attr("class", "tooltip-text-line")
                                //     .attr("x", "5")
                                //     .attr("dy", `14px`)
                                //     //.attr("fill", colors(key))
                                //     .text(`${value.toFixed(2)}`);

                                var tooltipWidth = tooltipText_arr[i].node().getBBox().width;
                                var tooltipHeight = tooltipText_arr[i].node().getBBox().height;
                                var rectOverlayWidth = rectOverlay_arr[i]
                                    .node()
                                    .getBBox().width;
                                tooltipBackground_arr[i]
                                    .attr("width", tooltipWidth + 10)
                                    .attr("height", tooltipHeight + 10);
                                if (nearestDateXCord + tooltipWidth >= rectOverlayWidth) {
                                    tooltip_arr[i].attr(
                                        "transform",
                                        "translate(" +
                                        (nearestDateXCord - tooltipWidth - 20) +
                                        "," +
                                        mouse[1] +
                                        ")"
                                    );
                                } else {
                                    tooltip_arr[i].attr(
                                        "transform",
                                        "translate(" +
                                        (nearestDateXCord + 10) +
                                        "," +
                                        mouse[1] +
                                        ")"
                                    );
                                }
                            })
                            .on("mouseover", function () {
                                mouseLine_arr[i].attr("opacity", "1");
                                tooltip_arr[i].attr("display", null);
                            })
                            .on("mouseout", function () {
                                mouseLine_arr[i].attr("opacity", "0");
                                tooltip_arr[i].attr("display", "none");
                                focus_arr[i].selectAll(".tooltip-line-circles").remove();
                            });
                        rectOverlay_arr.push(rectOverlay);

                        var mouseLine = focus_arr[i]
                            .append("path") // create vertical line to follow mouse
                            .attr("class", "mouse-line")
                            .attr("stroke", "#303030")
                            .attr("stroke-width", 2)
                            .attr("opacity", "0");
                        mouseLine_arr.push(mouseLine);

                        var tooltip = focus_arr[i]
                            .append("g")
                            .attr("class", "tooltip-wrapper")
                            .attr("display", "none");
                        tooltip_arr.push(tooltip);

                        var tooltipBackground = tooltip
                            .append("rect")
                            .attr("fill", "#e8e8e8")
                            .attr("opacity", 0.6);
                        tooltipBackground_arr.push(tooltipBackground);

                        var tooltipText = tooltip_arr[i].append("text");
                        tooltipText_arr.push(tooltipText);
                        // tree
                        var tree_tooltip = treeglyphs_arr[i]
                            .append("g")
                            .attr("class", "tree-tooltip-wrapper")
                            .attr("display", "none");
                        tree_tooltip_arr.push(tree_tooltip);

                        var tree_tooltipBackground = tree_tooltip
                            .append("rect")
                            .attr("fill", "#e8e8e8")
                            .attr("opacity", 0.6);
                        tree_tooltipBackground_arr.push(tree_tooltipBackground);

                        var tree_tooltipText = tree_tooltip_arr[i].append("text");
                        tree_tooltipText_arr.push(tree_tooltipText);

                        contextBrush_arr[i].call(brush.move, [focusChartHeight / 4, focusChartHeight / 2]);

                        // focus chart x label
                        focus_arr[i]
                            .append("text")
                            .attr(
                                "transform",
                                "translate(" +
                                chartWidth / 2 +
                                " ," +
                                (focusChartHeight + focusChartMargin.top + 25) +
                                ")"
                            )
                            .style("text-anchor", "middle")
                            .style("font-size", "18px")
                        //.text("Time (UTC)");

                        // focus chart y label
                        focus_arr[i]
                            .append("text")
                            .attr("text-anchor", "middle")
                            // .attr(
                            //     "transform",
                            //     "translate(" +
                            //     (-focusChartMargin.left + 20) +
                            //     "," +
                            //     focusChartHeight / 2 +
                            //     ")rotate(-90)"
                            // )
                            .attr('transform', 'translate(40,0)')
                            .style("font-size", "24px")
                            .text(arr[i]["code"])
                            .on('click', function () {
                                _this.$myBus.$emit('clicked_fund', { name: _this.selectedRows[0]['name'], fund: arr[i] })
                            });
                    }
                });
        },
    },
};
