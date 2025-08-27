<template>
    <div class="table_wrapper" style="width:1430px;margin-left:10px;margin-bottom:5px;">
        <el-button @click="deselectRows" style="width:16%">Deselect Rows</el-button>
        <el-button @click="test" style="width:16%">Import</el-button>
        <div class="slider_wrapper">
            <div class="slider-demo-block">
                <span class="demonstration">Time Step</span>
                <el-slider v-model="time_step" />
            </div>
        </div>
        <div class="time_range_wrapper">
            <div class="block">
                <span class="demonstration"></span>
                <el-date-picker v-model="time_range" type="daterange" unlink-panels range-separator="To"
                    start-placeholder="Start date" end-placeholder="End date" :shortcuts="shortcuts" :size="size" />
            </div>
        </div>
        <span style="margin-left:16px;font-size: 14px;color: var(--el-text-color-secondary);">Mean Method</span>
        <el-select v-model="mean_method" class="m-2" placeholder="Select" style="width:11%;margin-left:5px;margin-bottom: 2px;">
            <el-option v-for="item in mean_options" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <!-- <el-button @click="update">Update</el-button> -->
        <ag-grid-vue style="width: 1430px; height: 530px;" class="ag-theme-alpine" :columnDefs="columnDefs.value"
            :rowData="rowData.value" :defaultColDef="defaultColDef" rowSelection="multiple" animateRows="true"
            @cell-clicked="cellWasClicked" @grid-ready="onGridReady" @rowSelected="rowWasSelected"
            rowGroupPanelShow="always">
        </ag-grid-vue>
    </div>
</template>
<script src="./agGrid.js"></script>
<style scoped>
.slider_wrapper {
    display: inline-block;
    margin-left: 10px;
}

.slider-demo-block {
    display: grid;
    grid-template-columns: 80px 200px;
    align-items: center;
    width: 300px;
}

.slider-demo-block .el-slider {
    grid-column: span 1;
    margin-top: 0;
    margin-left: 0px;
}

.slider-demo-block .demonstration {
    grid-column: span 1;
    font-size: 14px;
    color: var(--el-text-color-secondary);
    line-height: 44px;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-bottom: 0;
}

.slider-demo-block .demonstration+.el-slider {
    flex: 0 0 70%;
}


.time_range_wrapper {
    display: inline-block;
}

.demo-date-picker {
    display: flex;
    width: 100%;
    padding: 0;
    flex-wrap: wrap;
}

.demo-date-picker .block {
    padding: 30px 0;
    text-align: center;
    border-right: solid 1px var(--el-border-color);
    flex: 1;
}

.demo-date-picker .block:last-child {
    border-right: none;
}

.demo-date-picker .demonstration {
    display: block;
    color: var(--el-text-color-secondary);
    font-size: 14px;
    margin-bottom: 20px;
}


.horizon {
    border-top: solid 1px #000;
    border-bottom: solid 1px #000;
    overflow-x: scroll;
    position: relative;
    margin-left: -20px;
}

.horizon+.horizon {
    border-top: none;
}

.horizon canvas {
    display: block;
    image-rendering: pixelated;
}

.horizon .title,
.horizon .value {
    bottom: 0;
    line-height: 30px;
    margin: 0 6px;
    position: absolute;
    font-family: sans-serif;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 1.);
    white-space: nowrap;
}

.horizon .title {
    left: 0;
}

.horizon .value {
    right: 0;
}
</style>