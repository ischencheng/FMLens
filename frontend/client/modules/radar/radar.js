import { ref } from "vue";
import { objectPick } from "_@vueuse_shared@9.5.0@@vueuse/shared";
const axios = require('axios');
export default {
    data() {
        let selectedRows = []
        let fmsMetrics = []
        const weight1 = ref(0), weight2 = ref(0), weight3 = ref(0), weight4 = ref(0), weight5 = ref(0), weight7 = ref(0);
        return {
            weight1, weight2, weight3, weight4, weight5, weight7,
            fmsMetrics, selectedRows
        }
    },
    watch: {
        selectedRows: {
            handler(newData, oldData) {
                console.log('selectedRows changes!')
                this.highlightSelected()
            },
            deep: true
        },
        fmsMetrics: {
            handler(newData, oldData) {
                console.log('fmsMetrics changes!')
                this.updateRadar()
            },
            deep: true
        }
    },
    components: {

    },
    created() {
        this.$myBus.$on("updateFmsMetrics", (res) => {
            console.log("fmsMetrics in radar", res)
            this.fmsMetrics = res;
        });
        this.$myBus.$on("updateSelectedRows", (res) => {
            console.log("selectedRows in radar", res)
            this.selectedRows = res;
        });
    },
    beforeDestroy: function () {
        this.$myBus.$off("updateFmsMetrics");
        this.$myBus.$off("updateSelectedRows");

    },
    methods: {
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
        compute_rank() {
            let _this = this;
            let weight_arr = [_this.weight1, _this.weight2, _this.weight3, _this.weight4, _this.weight5, _this.weight7]
            _this.post('http://10.19.130.69:5001/get_ranking', { 'weight': weight_arr })
                .then((data) => {
                    console.log(data.data)
                    return data.data
                }).then((rank_arr) => {
                    //_this.$myBus.$emit('rank_arr', rank_arr)
                    _this.$myBus.$emit('rank_arr', {ranking:["30079670", "30301688", "30699974", "30686999",
                        "30514243",
                        "30670568",
                        "30201494",
                        "30301688",
                        "30707945",
                        "30056227",
                        "30066552",
                        "30441407"

                    ]})
                })
        },
        highlightSelected() {
            let _this = this;
            console.log(_this.selectedRows)
            d3.selectAll('.radar svg .fms_line path')
                .attr('stroke', 'black')
                .attr('opacity', 0.1)
                .attr('fill', 'none')
                .attr('stroke-width', 2);
            let group = d3.selectAll('.radar svg .fms_line path')['_groups'][0]
            //console.log(d3.select(group[0]).attr("class"))
            for (let key of Object.keys(_this.selectedRows)) {
                for (let j = 0; j < group.length; ++j) {
                    let path = d3.select(group[j])
                    //console.log(typeof(path.attr("class").split('-')[1]))
                    if (parseInt(path.attr("class").split('-')[1]) == parseInt(_this.selectedRows[key]['fmcode'])) {
                        //console.log('here')
                        path.attr('stroke', 'steelblue')
                            .attr('opacity', 0.7)
                            .attr('fill', 'none')
                            .attr('stroke-width', 5);
                        continue
                    }
                }
            }

        },
        updateRadar() {
            let _this = this
            console.log(_this.fmsMetrics)
            d3.select('.radar svg').remove()
            let margin = { top: 0, right: 0, bottom: 0, left: 20 }
            let width = 580, height = 340;
            let svg = d3.select('.radar')
                .append('svg')
                .attr('width', width + margin.left + margin.right)
                .attr('height', height + margin.top + margin.bottom)
                .append('g')
                .attr('transform', 'translate(' + margin.left + ',' + margin.top + ')')


            let r = width * 0.3, stroke_width = 3, rx = 0.48 * width, ry = 0.8 * height
            let arcGenerator = d3.arc()
                .outerRadius(r)
                .innerRadius(r - stroke_width)
                .startAngle(-Math.PI / 2)
                .endAngle(Math.PI / 2);
            // let arcPathr = d3.path()
            //     .moveTo(0.56 * width, 0.7 * height)
            //     .arc(0.56 * width, 0.7 * height,width * 0.35,-Math.PI / 2,Math.PI / 2)
            //     .closePath()
            svg.append('path')
                .attr('transform', 'translate(' + rx + ',' + ry + ')')
                .attr('d', arcGenerator)
                .attr('opacity', .2)



            let keys = ["avg_returns", "avg_vol", "avg_sharpe", "avg_drawdown", "avg_turnover", "avg_center"]
            let axis_dict = {}, min_dict = {}, max_dict = {};
            let tmp = []
            let axis_len = 1.5 * r;
            for (let i = 0; i < keys.length; ++i) {
                tmp = []
                for (let j = 0; j < _this.fmsMetrics.length; ++j) {
                    tmp.push(_this.fmsMetrics[j][keys[i]])
                    min_dict[keys[i]] = Math.min.apply(null, tmp)
                    max_dict[keys[i]] = Math.max.apply(null, tmp)
                    axis_dict[keys[i]] = d3.scaleLinear()
                        .range([r / 2, 1.25 * r])
                        .domain([min_dict[keys[i]], max_dict[keys[i]]])
                }
            }

            function rotate([x0, y0], theta) {
                let x1 = Math.cos(theta) * x0 - Math.sin(theta) * y0
                let y1 = Math.sin(theta) * x0 + Math.cos(theta) * y0
                return [x1, y1]
            }

            function translate([x0, y0], [delta_x, delta_y]) {
                return [x0 + delta_x, y0 + delta_y]
            }

            // let x1, y1 = r0tate(1, 0, Math.PI / 2)
            // console.log(x1,y1)
            let r1 = r / 3, r2 = axis_len, delta_theta = Math.PI / (keys.length)
            let axis_coordinate = {}
            let axises = svg.append('g').attr('class', 'axis');
            for (let i = 0; i < keys.length; ++i) {
                // if(i==0 || i==keys.length-1){
                //     continue
                // }
                axis_coordinate[keys[i]] = []
                axis_coordinate[keys[i]].push(translate(rotate([r1, 0], Math.PI + i * delta_theta + 0.5 * delta_theta), [rx, ry]))
                axis_coordinate[keys[i]].push(translate(rotate([r2, 0], Math.PI + i * delta_theta + 0.5 * delta_theta), [rx, ry]))
                axises.append('path')
                    .attr('d', d3.line()(axis_coordinate[keys[i]]))
                    .attr('stroke', 'black')
                    .attr('stroke-width', 3)
                    .attr('opacity', .1)
            }


            let fms_line = svg.append('g').attr('class', 'fms_line')
            for (let i = 0; i < _this.fmsMetrics.length; ++i) {
                let multiLinkData = []
                for (let j = 1; j < keys.length; ++j) {
                    fms_line.append('path')
                        .attr('d', d3.linkHorizontal()({
                            source: translate(rotate([axis_dict[keys[j - 1]](_this.fmsMetrics[i][keys[j - 1]]), 0], Math.PI + (j - 1) * delta_theta + 0.5 * delta_theta), [rx, ry]),
                            target: translate(rotate([axis_dict[keys[j]](_this.fmsMetrics[i][keys[j]]), 0], Math.PI + j * delta_theta + 0.5 * delta_theta), [rx, ry])
                        }))
                        .attr('class', 'path-' + _this.fmsMetrics[i]["code"])
                        .attr('stroke', 'black')
                        .attr('opacity', 0.1)
                        .attr('fill', 'none')
                        .attr('stroke-width', 2);
                }

            }
            let text_label = svg.append('g')
                .attr('class', 'tex_label')
                .selectAll('text_anchor')
                .data(keys)
                .enter()
                .append('text')
                .attr('transform', function (d, i) {
                    let transfer = translate(rotate([r2, 0], Math.PI + i * delta_theta + 0.5 * delta_theta), [rx, ry])
                    return 'translate(' + transfer[0] + ',' + transfer[1] + ')';
                })
                .attr('text-anchor', 'middle')
                .attr("font-family", "sans-serif")
                .text((d) => d)







        }
    },
    setup() {
        //const weight1 = ref(0),weight2=ref(0)
        return {
            //weight1,weight2
        }

    },
}