import axios from "axios";

export default {
    data(){
        return {
            turn:0
        }
    },
    mounted: function () {
        let _this = this
        _this.draw_scatter()
            .then(res => {
                console.log(res);
                _this.sleep(50).then(() => {
                    _this.lasso_init();
                });
            })
    },
    methods: {
        post: function (route,data) {
            return axios({
                method: 'post',
                url: 'http://127.0.0.1:2001/'+route,
                params: {
                    data:data , // data 是当前的 reference
                },
                heads: {
                    'content-type': 'application/x-www-form-urlencoded'
                }
            });
        },
        lock(){
            let _this=this;
            let points=d3.selectAll('#app-wrapper > div > div:nth-child(2) > div.el-col.el-col-6.is-guttered > div > div:nth-child(2) > div > div > svg .selected').attr('class','locked')
            console.log(points);
            let selected=[]
            //console.log(points["_groups"][0][0]["__data__"]["code"])
            for(let i=0;i<points["_groups"][0].length;++i){
                //console.log('here')
                selected.push(points["_groups"][0][i]["__data__"])
            }
            _this.post('store_tmp_cluster',{selected:selected,turn:_this.turn});
            _this.turn=_this.turn+1;
        },
        unlock(){
            let _this=this;
            d3.selectAll('#app-wrapper > div > div:nth-child(2) > div.el-col.el-col-6.is-guttered > div > div:nth-child(2) > div > div > svg .selected').attr('class','')
            d3.selectAll('#app-wrapper > div > div:nth-child(2) > div.el-col.el-col-6.is-guttered > div > div:nth-child(2) > div > div > svg .locked').attr('class','')
            _this.post('store_tmp_cluster',{selected:[],turn:-1});
            _this.turn=0;
        },
        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        },
        draw_scatter() {
            return new Promise((resolve) => {
                fetch("http://127.0.0.1:2001/fms")
                    .then((res) => res.json())
                    .then((data) => {
                        var margin = { top: 10, right: 10, bottom: 10, left: 10 },
                            width = 628 - margin.left - margin.right,
                            height = 465 - margin.top - margin.bottom;
                        var svg_tsne1 = d3
                            .select(".svg_wrapper")
                            .append("svg")
                            .attr("width", width + margin.left + margin.right)
                            .attr("height", height + margin.top + margin.bottom);
                        var svg_tsne = svg_tsne1
                            .append("g")
                            .attr(
                                "transform",
                                "translate(" + margin.left + "," + margin.top + ")"
                            )
                            .attr("class", "scatter");

                        let x_min = 9999,
                            x_max = -9999,
                            y_min = 9999,
                            y_max = -9999;
                        for (let i = 0; i < data.length; ++i) {
                            x_min = Math.min(data[i]["tsne_x"], x_min);
                            x_max = Math.max(data[i]["tsne_x"], x_max);
                            y_min = Math.min(data[i]["tsne_y"], x_min);
                            y_max = Math.max(data[i]["tsne_y"], x_max);
                        }

                        let gap = 10
                        x_min = x_min - gap, x_max = x_max + gap, y_min = y_min - gap, y_max = y_max + gap
                        // // x axis
                        var x_tsne = d3
                            .scaleLinear()
                            .domain([x_min, x_max])
                            .range([0, width]);

                        // // y axis
                        var y_tsne = d3
                            .scaleLinear()
                            .domain([y_min, y_max])
                            .range([height, 0]);

                        // add dots
                        let dots = data;
                        //console.log(data);
                        
                        let min_return_rate = 20
                        let max_return_rate = -10
                        for (let i = 0; i < data.length; ++i) {
                            //console.log(data[i].return)
                            min_return_rate = Math.min(min_return_rate, data[i].return)
                            max_return_rate = Math.max(max_return_rate, data[i].return)
                        }
                        console.log(min_return_rate,max_return_rate)

                        let mycolor = d3.scaleLinear()
                            //.range(['#3366ff', '#99ff33'])
                            .range(['blue','red'])
                            .domain([0, 1])
                        var radius = 2;
                        svg_tsne
                            .selectAll(".dot")
                            .data(dots)
                            .enter()
                            .append("circle")
                            .attr("id", (d) => d.code)
                            .attr("cx", (d) => x_tsne(d.tsne_x))
                            .attr("cy", (d) => y_tsne(d.tsne_y))
                            .attr("r", radius)
                            .attr('opacity',.5)
                            .attr("fill", (d) => {
                                //console.log(d.return)
                                //console.log(Math.asin((d.return-min_return_rate)/(0.3-min_return_rate)))
                                //let a=mycolor(Math.asin((d.return-min_return_rate)/(3-min_return_rate)));
                                let a=mycolor(d.return)
                                return a
                            });

                        // let circles=svg_tsne.selectAll('circle')
                        // console.log(circles)
                        resolve('rendered')

                    });
            })
        },
        lasso_init() {
            let _this = this;
            // var data = new Array(100).fill(null).map(() => [Math.random(), Math.random()]);
            var w = 600;
            var h = 500;
            //var r = 3.5;
            //await _this.render_scatter();
            // var svg = d3.select(".tsne-scatter").append("svg")
            //     .attr("width", w)
            //     .attr("height", h);
            var svg = d3.select(".svg_wrapper svg");
            //console.log(svg);
            //console.log(document.querySelector('.tsne-scatter svg'));
            // let g=svg.append('g');
            var g = svg.selectAll("g");
            //console.log(g)
            var circles = g.selectAll("circle");

            //console.log(circles);
            // var circles = g.selectAll("circle")
            //     .data(data)
            //     .enter()
            //     .append("circle")
            //     .attr("cx", d => d[0] * w)
            //     .attr("cy", d => d[1] * h)
            //     .attr("r", r)
            //     .attr('id', (d, i) => 'circle_' + i);

            // Lasso functions
            var lasso_start = function () {
                lasso
                    .items()
                    //.attr("r", r) // reset size
                    .classed("not_possible", true)
                    .classed("selected", false);
            };

            var lasso_draw = function () {
                // Style the possible dots
                lasso
                    .possibleItems()
                    .classed("not_possible", false)
                    .classed("possible", true);

                // Style the not possible dot
                lasso
                    .notPossibleItems()
                    .classed("not_possible", true)
                    .classed("possible", false);
            };

            var lasso_end = function () {
                // Reset the color of all dots
                lasso.items().classed("not_possible", false).classed("possible", false);

                // Style the selected dots
                lasso.selectedItems().classed("selected", true);
                //.attr("r", 7);

                // Reset the style of the not selected dots
                lasso.notSelectedItems();
                //.attr("r", 3.5);

                //console.log(lasso.selectedItems());
                let points = lasso.selectedItems()["_groups"][0];
                
                // let selected=[]
                // for(let i=0;i<points.length;++i){
                //     selected.push(points[i]["__data__"]["code"])
                // }
                // _this.turn=_this.turn+1;
                // _this.post('tmp_cluster',{selected:selected,turn:_this.turn});
                //clear data
                //append selectde items into _this.data
                // for (let i = 0; i < points.length; ++i) {
                //     //console.log(points[i].id);
                //     _this.add({ label: points[i].id, key: i });
                // }
            };

            var lasso = d3.lasso()
                .closePathSelect(true)
                .closePathDistance(100)
                .items(circles)
                .targetArea(svg)
                .on("start", lasso_start)
                .on("draw", lasso_draw)
                .on("end", lasso_end);

            svg.call(lasso);
            //zoom
            svg.call(
                d3
                    .zoom()
                    .extent([
                        [0, 0],
                        [w, h],
                    ])
                    .scaleExtent([0.5, 10])
                    .on("zoom", zoomed)
            );

            function zoomed(event) {
                g.attr("transform", d3.event.transform);
            }
        },
    },
};
