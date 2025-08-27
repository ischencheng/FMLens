<template>
    <div class="ihg_wrapper_returns">
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: -1,
        };
    },
    beforeMount() {
    },
    mounted() {
        let _this = this;
        // _this.sleep(100).then(() => {
        //     _this.render();
        // });
    },
    methods: {
        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        },
        render() {
            let _this = this;
            if (_this.value != -1) return
            _this.value = 1
            let margin = { top: 0, right: 0, bottom: 0, left: 0 }
            let width = 100 - margin.left - margin.right, height = 80 - margin.top - margin.bottom
            //console.log(_this.params.value)
            let ihg = document.querySelectorAll(".ihg_wrapper")
            //console.log(ihg)
            let data = _this.params.value
            if (data.length > 0) {
                for (let i = 0; i < ihg.length; ++i) {
                    // let svg=ihg[i].appendChild(document.createElement('svg'))   
                    // console.log(svg)
                    let svg = d3.create('svg')
                        .attr('width', width)
                        .attr('height', height)
                    ihg[i].innerHTML = svg

                }
            }


        }
    },
    setup(props) {

        // let {value}=props.params;
        // let margin={top: 0, right:0, bottom:0, left:0}
        // let width=100-margin.left-margin.right,height=80-margin.top-margin.bottom
        // let svg=d3.select(".ihg_wrapper")
        // .append('svg')
        // .attr('width',width)
        // .attr('height',height)
        // return {svg}

        // let { value } = props.params;
        // console.log(props.params)
        // console.log(value)
        // return { value }
    },
}
</script>

<style scoped>

</style>