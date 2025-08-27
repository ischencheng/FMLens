// import HttpHelper from "common/utils/axios_helper.js";
// import { reactive, onMounted, ref} from 'vue';
// import { ElTable, ElTableColumn } from "element-plus";
// import 'element-plus/es/components/table/style/css';
import agGrid from "../agGrid/agGrid.vue";
import summaryPlot from "../summaryPlot/summaryPlot.vue";
import scatter from "../scatter/scatter.vue";
import radar from "../radar/radar.vue";
import prediction from "../prediction/prediction.vue";
import comparison from "../comparison/comparison.vue";


export default {
    data: function () {
        return {

        };
    },
    created() {

    },
    methods: {

    },
    components: {
        // ElTable,
        // ElTableColumn,
        summaryPlot,
        agGrid,
        scatter,
        radar,
        prediction,
        comparison,
    },
    mounted: function () {
        //this.draw_summary_plot()
    },


    // setup() {
    //     const gridApi = ref(null)

    //     const onGridReady = (params) => {
    //         gridApi.value = params.api;
    //     };
    //     const rowData = reactive({

    //         // value: [
    //         //     // { make: 'Vauxhall', model: 'Corse', price: 17000 },
    //         //     // { make: 'Ford', model: 'Fiesta', price: 18000 },
    //         //     // { make: 'Vauxhall', model: 'Golf', price: 20000 },
    //         // ],
    //     });

    //     const columnDefs = reactive({
    //         value: [
    //             { field: 'symbol', maxWidth: 120 },
    //             { field: 'name', minWidth: 250 },
    //             { field: 'change', cellRenderer: 'agSparklineCellRenderer' },
    //             { field: 'volume', type: 'numericColumn', maxWidth: 140 },
    //         ],
    //     });

    //     const defaultColDef = {
    //         sortable: true,
    //         filter: true,
    //         enableRowGroup: true,
    //         flex: 1
    //     }
    //     onMounted(() => {

    //         fetch("http://127.0.0.1:2001/tabledata")
    //             .then((result) => result.json())
    //             .then((remoteRowData) => {
    //                 (rowData.value = remoteRowData)
    //             });
    //     });
    //     return {
    //         onGridReady,
    //         columnDefs,
    //         rowData,
    //         defaultColDef,
    //         cellWasClicked: (event) => { // Example of consuming Grid Event
    //             console.log("cell was clicked", event);
    //         },
    //         rowWasSelected: (event) => {
    //             console.log("row was selected", event)
    //         },
    //         deselectRows: (event) => {
    //             console.log('here')
    //             gridApi.value.deselectAll()
    //         }
    //     }
    // },

};