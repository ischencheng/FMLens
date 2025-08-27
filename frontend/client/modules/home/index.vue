<template>
  <div class="home">
    <el-row>
      <div class="header">
        FMLens</div>
    </el-row>
    <el-row :gutter="10">
      <!-- the left side -->
      <el-col :span="6">
        <div class="grid-content bg" style="height: 1440px; margin: 10px 0px 10px 0px;">
          <h1 class="subTitle">
            FM Overview
          </h1>
          <div style="height: 510px; margin:0px 0px 10px 0px;">
            <scatter></scatter>
          </div>
          <summaryPlot></summaryPlot>
        </div>
      </el-col>

      <!-- in the middle -->
      <el-col :span="18">
        <el-row>
          <div class="grid-content bg" id="intro" style="height: 620px; margin: 10px 0px 10px 0px;">
            <el-row>
              <h1 class="subTitle">
                Ranking View
              </h1>
            </el-row>
            <el-row>
              <el-col :span="17">
                <agGrid></agGrid>
              </el-col>
              <el-col :span="7">
                <radar></radar>
              </el-col>
            </el-row>
          </div>
        </el-row>
        <el-row>

          <div class="grid-content bg" style="height: 810px; margin: 0px 0px 0px 0px;">
            <el-row>
              <el-col :span="18">
                <el-row>
                  <h1 class="subTitle">
                    Historical Management View
                  </h1>
                </el-row>
                <prediction></prediction>
              </el-col>
              <el-col :span="6">
                <el-row>
                  <h1 class="subTitle">
                    Comparison View
                  </h1>
                </el-row>
                <comparison></comparison>
              </el-col>
            </el-row>
          </div>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>
<script src="./script.js"></script>

<style lang="less">
body {
  --border_radius: 8px;
}

/* 画布大小 2560*1440 + 标题大小 2560 * 55 */
.home {
  width: 2800px;
  height: 1440px;
  margin: auto auto;
}

/* 标题FMLens */
.header {
  margin: 10px;
  height: 52px;
  color: #000000;
  /* font-size: 32px; */
  font: 48px "CormorantBold";
}

/* 小标题 */
.subTitle {
  margin: 0px 0px 0px 0px;
  font: 24px "CormorantBold";
  color: #000000;
  background-color: #ffffff;
  border-radius: 8px 8px 0px 0px;
  padding: 0px 10px;
}

/* text, element-table */
text,
.el-table {
  font-family: "CormorantSemiBold";
}

/* 背景 */
.bg {
  /* height: 1440px; */
  background: #ffffff;
}

.grid-content {
  border: 2px solid #dcd9d9;
  border-radius: var(--border_radius);
  min-height: 36px;
  height: inherit;
}

.table_wrapper,
.radar_wrapper {
  display: inline-block;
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