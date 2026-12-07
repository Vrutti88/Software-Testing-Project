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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9517412935323383, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9785714285714285, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9933333333333333, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.9929577464788732, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9925373134328358, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9866666666666667, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.993421052631579, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.39552238805970147, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.993421052631579, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9779411764705882, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9925373134328358, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9863013698630136, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 938, 0, 0.0, 85.3955223880596, 10, 1220, 50.0, 178.10000000000002, 250.0999999999999, 557.4900000000001, 15.7994913170173, 84.84699506476444, 3.924524873039802], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 70, 0, 0.0, 108.94285714285712, 15, 1220, 54.5, 237.09999999999997, 479.9000000000001, 1220.0, 1.3008976193573565, 12.12731315857942, 0.32268358917653184], "isController": false}, {"data": ["GET JS - resident.js", 72, 0, 0.0, 73.63888888888891, 12, 498, 44.5, 143.50000000000006, 208.74999999999997, 498.0, 1.3097100447484264, 13.901600074580712, 0.326148497471532], "isController": false}, {"data": ["GET CSS - responsive.css", 75, 0, 0.0, 75.0133333333333, 10, 505, 38.0, 188.40000000000003, 268.4000000000003, 505.0, 1.3148898122337347, 2.191911044416978, 0.33257466930521223], "isController": false}, {"data": ["GET JS - technician.js", 71, 0, 0.0, 93.9718309859155, 12, 552, 67.0, 211.99999999999997, 323.19999999999976, 552.0, 1.3069970362461572, 8.032160497165105, 0.32802562335474844], "isController": false}, {"data": ["GET JS - navigation.js", 67, 0, 0.0, 82.59701492537313, 13, 902, 50.0, 167.4000000000001, 249.79999999999964, 902.0, 1.2851005063679608, 8.49496614023899, 0.32253010755524014], "isController": false}, {"data": ["GET CSS - animations.css", 75, 0, 0.0, 92.31999999999998, 11, 577, 54.0, 209.40000000000012, 327.60000000000014, 577.0, 1.3122670725946146, 1.4365736214634404, 0.33191130058789564], "isController": false}, {"data": ["GET JS - mock-data.js", 74, 0, 0.0, 73.95945945945945, 11, 495, 48.0, 144.5, 166.0, 495.0, 1.3263550329796387, 5.331325503656438, 0.33158875824490963], "isController": false}, {"data": ["GET Home Page (index.html)", 76, 0, 0.0, 83.07894736842105, 11, 521, 55.5, 173.09999999999997, 259.29999999999995, 521.0, 1.2986569153480743, 3.5066273153685796, 0.3056409341785995], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 67, 0, 0.0, 1145.671641791045, 544, 2398, 1093.0, 1793.6, 2163.6, 2398.0, 1.2544937088076693, 87.71165192948622, 4.051377631862268], "isController": true}, {"data": ["GET CSS - style.css", 76, 0, 0.0, 81.88157894736841, 14, 561, 52.5, 157.89999999999998, 280.7999999999997, 561.0, 1.3098931402964495, 14.639079196828678, 0.3249149000344709], "isController": false}, {"data": ["GET JS - committee.js", 68, 0, 0.0, 97.54411764705884, 10, 739, 65.5, 177.00000000000006, 425.3499999999992, 739.0, 1.2790369604062823, 4.609029671776545, 0.3197592401015706], "isController": false}, {"data": ["GET JS - app.js", 67, 0, 0.0, 85.65671641791046, 10, 1072, 53.0, 177.0000000000001, 286.39999999999964, 1072.0, 1.2833282255593013, 3.091768293412887, 0.3133125550681888], "isController": false}, {"data": ["GET JS - state.js", 74, 0, 0.0, 81.68918918918922, 10, 489, 44.5, 220.0, 255.5, 489.0, 1.3262837171789588, 6.7713000716910114, 0.32639013352450935], "isController": false}, {"data": ["GET JS - components.js", 73, 0, 0.0, 82.05479452054792, 12, 563, 50.0, 182.60000000000005, 239.99999999999986, 563.0, 1.3131622025147955, 7.1569904806983144, 0.3295729355920922], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 938, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
