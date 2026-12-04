/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9463019250253293, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9852941176470589, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9788732394366197, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9931506849315068, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9924242424242424, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.98, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9931506849315068, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.98, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.3560606060606061, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9933333333333333, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9924242424242424, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9924242424242424, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9794520547945206, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9930555555555556, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 921, 0, 0.0, 94.90119435396319, 9, 1196, 62.0, 187.0, 287.69999999999993, 846.56, 15.530935397379471, 83.34553604176152, 3.8577026525690967], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 68, 0, 0.0, 110.45588235294117, 13, 859, 72.0, 223.0, 342.04999999999984, 859.0, 1.2793497892835641, 11.927687928017761, 0.31733871726369656], "isController": false}, {"data": ["GET JS - resident.js", 71, 0, 0.0, 105.5915492957746, 13, 855, 56.0, 184.2, 516.1999999999953, 855.0, 1.3038767377371312, 13.840957167190053, 0.3246958673075863], "isController": false}, {"data": ["GET CSS - responsive.css", 73, 0, 0.0, 70.5068493150685, 9, 505, 61.0, 129.60000000000005, 157.79999999999998, 505.0, 1.3057398894592804, 2.1779333312465345, 0.3302603821972204], "isController": false}, {"data": ["GET JS - technician.js", 68, 0, 0.0, 82.97058823529414, 13, 339, 61.0, 182.5, 227.09999999999988, 339.0, 1.27721117184125, 7.850358511297684, 0.3205500694953138], "isController": false}, {"data": ["GET JS - navigation.js", 66, 0, 0.0, 89.30303030303028, 15, 539, 68.5, 199.30000000000004, 237.29999999999995, 539.0, 1.2824997085227934, 8.479026393261046, 0.3218773682523027], "isController": false}, {"data": ["GET CSS - animations.css", 75, 0, 0.0, 102.93333333333337, 10, 847, 64.0, 277.0, 387.80000000000047, 847.0, 1.301021735736465, 1.425533581539369, 0.3290670210505317], "isController": false}, {"data": ["GET JS - mock-data.js", 73, 0, 0.0, 91.93150684931511, 11, 659, 70.0, 199.2000000000001, 266.2999999999999, 659.0, 1.3070959193539724, 5.255189355449516, 0.3267739798384931], "isController": false}, {"data": ["GET Home Page (index.html)", 75, 0, 0.0, 135.88000000000002, 9, 1196, 89.0, 295.4, 497.60000000000036, 1196.0, 1.290366980369217, 3.485502995802006, 0.3036898850283021], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 66, 0, 0.0, 1292.5151515151513, 585, 2432, 1293.5, 1878.7000000000005, 2087.35, 2432.0, 1.238668993862958, 86.6209452944654, 4.000271838578909], "isController": true}, {"data": ["GET CSS - style.css", 75, 0, 0.0, 91.90666666666668, 9, 667, 57.0, 182.00000000000017, 298.4000000000001, 667.0, 1.3006156247290384, 14.536665844749848, 0.3226136412902107], "isController": false}, {"data": ["GET JS - committee.js", 66, 0, 0.0, 70.16666666666664, 10, 636, 49.5, 135.0000000000001, 195.24999999999997, 636.0, 1.2812051092906782, 4.6180938070233335, 0.32030127732266955], "isController": false}, {"data": ["GET JS - app.js", 66, 0, 0.0, 74.22727272727273, 10, 849, 37.5, 171.0, 242.39999999999995, 849.0, 1.2860483242400624, 3.099577406469213, 0.3139766416601715], "isController": false}, {"data": ["GET JS - state.js", 73, 0, 0.0, 103.60273972602738, 12, 859, 58.0, 195.80000000000024, 332.29999999999916, 859.0, 1.3085016759576262, 6.681792249592213, 0.322014084317697], "isController": false}, {"data": ["GET JS - components.js", 72, 0, 0.0, 98.68055555555554, 10, 850, 65.0, 223.40000000000003, 285.4999999999995, 850.0, 1.3035685188202706, 7.105976046928467, 0.32716514583672807], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 921, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
