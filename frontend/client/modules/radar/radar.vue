<template>
    <div class="radar_wrapper" style="width:600px">
        <el-row>
            <div class="radar"></div>
        </el-row>
        <el-row>
            <el-col :span="18">
                <div class="control">
                    <el-row>
                        <el-col :span="4">
                            <div class="slider-demo-block">
                                <span class="demonstration">Return &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
                                <el-slider v-model="weight1" vertical height="200px" :min="-100" :max="100"/>
                            </div>
                        </el-col>
                        <el-col :span="4">
                            <div class="slider-demo-block">
                                <span class="demonstration">Volatility &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
                                <el-slider v-model="weight2" vertical height="200px" :min="-100" :max="100"/>
                            </div>
                        </el-col>
                        <el-col :span="4">
                            
                            <div class="slider-demo-block">
                                <span class="demonstration">Sharpe Ratio</span>
                                <el-slider v-model="weight3" vertical height="200px" :min="-100" :max="100" />
                            </div>
                        </el-col>
                        <el-col :span="4">
                            
                            <div class="slider-demo-block">
                                <span class="demonstration">Maximum Drawdown</span>
                                <el-slider v-model="weight4" vertical height="200px" :min="-100" :max="100"/>
                            </div>
                        </el-col>
                        <el-col :span="4">
                            
                            <div class="slider-demo-block">
                                <span class="demonstration">Turnover Ratio</span>
                                <el-slider v-model="weight5" vertical height="200px" :min="-100" :max="100"/>
                            </div>
                        </el-col>
                        <el-col :span="4">
                            
                            <div class="slider-demo-block">
                                <span class="demonstration">Top 10 Position</span>
                                <el-slider v-model="weight7" vertical height="200px" :min="-100" :max="100" />
                            </div>
                        </el-col>
                    </el-row>
                </div>
            </el-col>
            <el-col :span="6">
                <el-button class="compute" @click="compute_rank">Compute</el-button>
                <el-button class="reset">Reset</el-button>
            </el-col>
        </el-row>
    </div>
</template>
<script src="./radar.js"></script>
<style scoped>
.radar_wrapper {
    display: grid;
    width: 100%;
    grid-template-rows: 250px 220px;
}

.radar {
    display: grid;
    grid-row: span 1;
    height: 340px;
}


.control {
    height: 300px;
    margin-left: 50px;
    margin-top: 10px;
}

.compute {
    margin-top: 120px;
    width: 100px;
    margin-left: 10px;
}

.reset {
    margin-top: 60px;
    width: 100px;
}


.slider-demo-block {
    align-items: center;
}



.slider-demo-block .el-slider {
    margin-top: 20px;
    margin-left: 16px;
}

.slider-demo-block .demonstration {
    /* text-align: center; */
    display: inline-block;
    margin-top: 50px;
    transform: rotate(-30deg);
}

</style>