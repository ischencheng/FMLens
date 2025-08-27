<template>
    <div class="scatter_wrapper">
        <el-button style="width:45%; margin-left:25px;" @click="lock"><svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"
                data-v-029747aa="">
                <path fill="currentColor"
                    d="M406.656 706.944 195.84 496.256a32 32 0 1 0-45.248 45.248l256 256 512-512a32 32 0 0 0-45.248-45.248L406.592 706.944z">
                </path>
            </svg>Lock</el-button>
        <el-button style="width:45%" @click="unlock"><svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" data-v-029747aa="">
                <path fill="currentColor"
                    d="M224 448a32 32 0 0 0-32 32v384a32 32 0 0 0 32 32h576a32 32 0 0 0 32-32V480a32 32 0 0 0-32-32H224zm0-64h576a96 96 0 0 1 96 96v384a96 96 0 0 1-96 96H224a96 96 0 0 1-96-96V480a96 96 0 0 1 96-96z">
                </path>
                <path fill="currentColor"
                    d="M512 544a32 32 0 0 1 32 32v192a32 32 0 1 1-64 0V576a32 32 0 0 1 32-32zm178.304-295.296A192.064 192.064 0 0 0 320 320v64h352l96 38.4V448H256V320a256 256 0 0 1 493.76-95.104l-59.456 23.808z">
                </path>
            </svg>Unlock</el-button>
        <div class="svg_wrapper"></div>
    </div>
</template>
<script src="./scatter.js"></script>
<style lang="less">
.scatter_wrapper {
    padding-top: 10px;
    border-top: 2px solid #dcd9d9;
    border-radius: var(--border_radius);
}

.lasso path {
    stroke: rgb(80, 80, 80);
    stroke-width: 2px;
}

.lasso .drawn {
    fill-opacity: .05;
}

.lasso .loop_close {
    fill: none;
    stroke-dasharray: 4, 4;
}

.lasso .origin {
    fill: #3399FF;
    fill-opacity: .5;
}

.not_possible {
    fill: rgb(200, 200, 200);
}

.possible {
    fill: #EC888C;
}

.selected {
    opacity: 1 !important;
    border: black;
    border-width: 0.5px;
}

.locked {
    opacity: 1 !important;
    border: black;
    border-width: 0.5px;
}
</style>