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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9710806697108066, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9856115107913669, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.9928057553956835, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9927007299270073, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.4854014598540146, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9927007299270073, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9963235294117647, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2491, 0, 0.0, 71.9995985547973, 4, 604, 46.0, 165.80000000000018, 218.0, 320.15999999999985, 56.137741419331576, 242.6370140978185, 13.675726405978862], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 139, 0, 0.0, 107.46043165467628, 10, 604, 53.0, 253.0, 320.0, 602.8, 3.5609068784424234, 27.215484701229666, 0.8624071346227745], "isController": false}, {"data": ["GET JS - resident.js", 144, 0, 0.0, 82.6597222222222, 9, 367, 46.0, 220.5, 254.5, 362.0500000000001, 3.686352814683972, 31.763593426004146, 0.8963885262268643], "isController": false}, {"data": ["GET CSS - responsive.css", 193, 0, 0.0, 62.46632124352333, 5, 229, 40.0, 140.6, 196.0, 225.24, 4.956343091936312, 7.354237890023113, 1.224565236581921], "isController": false}, {"data": ["GET JS - technician.js", 139, 0, 0.0, 90.94244604316549, 8, 588, 59.0, 211.0, 249.0, 586.4, 3.561180569788891, 18.405170757327323, 0.8729065654463005], "isController": false}, {"data": ["GET JS - navigation.js", 137, 0, 0.0, 110.05839416058396, 8, 575, 81.0, 253.0, 326.1, 563.6000000000001, 3.5861996754096643, 24.841554638827812, 0.8790391782498299], "isController": false}, {"data": ["GET CSS - animations.css", 200, 0, 0.0, 51.34999999999999, 4, 229, 32.5, 104.80000000000001, 167.19999999999982, 225.0, 4.642633301608672, 5.075273226223914, 1.1470568606513614], "isController": false}, {"data": ["GET JS - firebase-config.js", 188, 0, 0.0, 49.89361702127656, 5, 195, 34.0, 110.0, 128.0, 193.21999999999997, 4.825585872327318, 5.049027904335326, 1.2063964680818295], "isController": false}, {"data": ["GET JS - mock-data.js", 171, 0, 0.0, 54.61403508771928, 6, 223, 35.0, 106.0, 124.60000000000005, 205.00000000000003, 4.3874278383579215, 14.488028183130211, 1.0711493745991019], "isController": false}, {"data": ["GET Home Page (index.html)", 205, 0, 0.0, 67.73170731707314, 6, 403, 47.0, 143.8, 167.39999999999998, 220.79999999999995, 4.620551310658823, 11.070679819742152, 1.0603804277390854], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 137, 0, 0.0, 1093.817518248175, 316, 2048, 1084.0, 1441.0, 1706.7, 2003.9200000000005, 3.4966819806023484, 234.33175508071722, 12.771832328356304], "isController": true}, {"data": ["GET CSS - style.css", 203, 0, 0.0, 82.30049261083742, 6, 283, 69.0, 194.6, 228.7999999999998, 261.84000000000003, 4.705827808428763, 40.34630683793871, 1.1396926723538412], "isController": false}, {"data": ["GET JS - committee.js", 137, 0, 0.0, 81.48905109489054, 8, 573, 46.0, 210.0, 244.69999999999996, 563.5000000000001, 3.586105803209172, 10.53168067625579, 0.8755141121116142], "isController": false}, {"data": ["GET JS - app.js", 136, 0, 0.0, 86.96323529411767, 8, 574, 73.5, 196.5, 230.95000000000007, 497.03999999999905, 3.6407442109490025, 8.807493140141883, 0.8675210815151921], "isController": false}, {"data": ["GET JS - firebase-service.js", 184, 0, 0.0, 58.12499999999998, 7, 187, 39.0, 111.5, 132.0, 177.65000000000006, 4.715772207699011, 22.92684325984161, 1.1835482982213337], "isController": false}, {"data": ["GET JS - state.js", 164, 0, 0.0, 63.41463414634147, 9, 226, 43.5, 115.5, 182.25, 216.24999999999991, 4.196305204441942, 24.72448253831687, 1.0080967580983573], "isController": false}, {"data": ["GET JS - components.js", 151, 0, 0.0, 60.059602649006635, 8, 259, 36.0, 130.80000000000024, 202.0, 247.55999999999977, 3.8629793548057, 18.05622565651462, 0.9468826348205378], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2491, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
