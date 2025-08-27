<template>
    <div class="comparision_wrapper" style="width:540px;height:760px">
        <div class="table" style="height:360px ;width: 90%">
            <el-table :data="tableData" :span-method="objectSpanMethod" max-height="350" :row-class-name="tableRowClassName">
                <!-- <el-table-column fixed prop="date" label="Date" width="150" /> -->
                <el-table-column prop="name" label="Name" width="90" sortable />
                <el-table-column prop="code" label="Code" width="70" />
                <el-table-column prop="start_time" label="Start Time" width="100" />
                <el-table-column prop="end_time" label="End Time" width="100" />
                <el-table-column  id="color" prop="color" label="Color" width="60" />
                <el-table-column fixed="right" label="Del" width="60">
                    <template #default="scope">
                        <el-button link type="primary" size="small" @click.prevent="deleteRow(scope.$index)">
                            Del
                        </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <!-- <el-button class="mt-4" style="width: 100%" @click="onAddItem">Add Item</el-button> -->
        </div>
        <div class="linechart" style="height:380px ;width: 90%"></div>
    </div>
</template>
<script src="./comparison.js"></script>
<style>
.table,.linechart {
margin-right: 0px;
  border: 2px solid #dcd9d9;
  border-radius: var(--border_radius);
  margin-bottom: 10px;
  /* min-height: 36px;
  height: inherit; */
}

/* .el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-warning-light-9);
}
.el-table .success-row {
  --el-table-tr-bg-color: var(--el-color-success-light-9);
} */
</style>