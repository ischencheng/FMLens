<template>
    <div class="prediction_wrapper" style="width:1500px;height:760px;">
        <el-tabs v-model="editableTabsValue" type="card" editable @edit="handleTabsEdit">
            <el-tab-pane :key="item.name" v-for="(item) in editableTabs" :label="item.title" :name="item.name">
                {{ item.content }}
            </el-tab-pane>
        </el-tabs>
    </div>

</template>
<script src='./prediction.js'></script>
<style scoped>
.prediction_wrapper {
    overflow-y: auto;
    overflow-x: hidden;
}

.prediction_wrapper .chart {
    border-style: solid;
    border-color: red;
}

</style>