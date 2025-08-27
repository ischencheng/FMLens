<template>
    <div class="summary_plot_wrapper">
        <el-select v-model="value" style="margin-left: 25px;width: 40%;" class="m-2" placeholder="Select">
            <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button style="width:25%;margin-left: 10px;" @click="draw_summary_plot">
            Compare
        </el-button>
        <el-button style="width:25%"  @click="clear">
            Clear
        </el-button>
        <!-- <el-button style="width:15%"  @click="clear2">
            Clear<el-icon>
                <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-v-029747aa="">
                    <path fill="currentColor"
                        d="M754.752 480H160a32 32 0 1 0 0 64h594.752L521.344 777.344a32 32 0 0 0 45.312 45.312l288-288a32 32 0 0 0 0-45.312l-288-288a32 32 0 1 0-45.312 45.312L754.752 480z">
                    </path>
                </svg>
            </el-icon>
        </el-button> -->
        <div class="summary_plot"></div>
    </div>

</template>
<script src="./summaryPlot.js"></script>
  
<style lang="less" scoped>
.summary_plot_wrapper {
    padding-top: 10px;
    border-top: 2px solid #dcd9d9;
    border-radius: var(--border_radius);
}

.summary_plot{
    overflow-y: hidden;
    height: 850px;
}


text,
.el-table {
    font-family: "CormorantSemiBold";
}

@font-face {
    font-family: "CormorantBold";
    src: url("../../assets/font/hind-bold.ttf");
}

@font-face {
    font-family: "CormorantSemiBold";
    src: url("../../assets/font/hind-semibold.ttf");
}
</style>