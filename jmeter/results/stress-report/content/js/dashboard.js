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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9615114646700983, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9892086330935251, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9863481228668942, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9926900584795322, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.9930555555555556, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9899193548387096, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9902234636871509, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9785932721712538, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9875311720698254, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.5204918032786885, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9881889763779528, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9924812030075187, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.991304347826087, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9841772151898734, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9850993377483444, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4030, 0, 0.0, 77.05012406947907, 8, 2147, 32.0, 165.0, 236.0, 721.0, 67.64468913656506, 360.9485546822546, 16.79098703756546], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 278, 0, 0.0, 77.13669064748197, 10, 2078, 34.5, 164.49999999999997, 241.30000000000007, 687.5499999999947, 5.076976459630733, 47.333881113373636, 1.2593281452599667], "isController": false}, {"data": ["GET JS - resident.js", 293, 0, 0.0, 80.45392491467577, 10, 2127, 34.0, 161.60000000000025, 228.4000000000001, 963.7800000000027, 5.25645395669256, 55.79849073168763, 1.3089802333560574], "isController": false}, {"data": ["GET CSS - responsive.css", 342, 0, 0.0, 63.792397660818715, 8, 820, 25.0, 137.39999999999998, 222.49999999999966, 676.7099999999994, 5.952070171774657, 9.92786704432726, 1.5054552485250352], "isController": false}, {"data": ["GET JS - technician.js", 288, 0, 0.0, 69.9861111111111, 9, 1393, 30.0, 130.3000000000003, 213.20000000000005, 961.8600000000004, 5.212386657738041, 32.03785314824535, 1.3081868857799577], "isController": false}, {"data": ["GET JS - navigation.js", 248, 0, 0.0, 74.64112903225804, 9, 1355, 35.0, 166.2999999999998, 237.79999999999973, 628.55, 4.612408867728016, 30.49414847120964, 1.1576065224668948], "isController": false}, {"data": ["GET CSS - animations.css", 358, 0, 0.0, 62.65921787709493, 8, 629, 24.5, 160.70000000000016, 222.0, 621.2800000000002, 6.198812182916904, 6.792057880110124, 1.5678636282963656], "isController": false}, {"data": ["GET JS - mock-data.js", 327, 0, 0.0, 93.72477064220179, 9, 2099, 28.0, 166.5999999999999, 268.99999999999864, 1436.599999999999, 5.750765010024269, 23.120995650654216, 1.4376912525060672], "isController": false}, {"data": ["GET Home Page (index.html)", 401, 0, 0.0, 92.69326683291766, 9, 2117, 49.0, 198.8, 289.29999999999984, 821.2000000000025, 6.74550439887631, 18.22076676493347, 1.5875650001261628], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 244, 0, 0.0, 954.7172131147543, 252, 3207, 653.0, 1906.0, 2488.25, 3078.850000000002, 4.435154048895756, 309.5399408115968, 14.261167408888484], "isController": true}, {"data": ["GET CSS - style.css", 381, 0, 0.0, 75.4225721784777, 9, 1465, 30.0, 165.0, 250.5999999999999, 627.08, 6.5302344714109415, 72.98684914579906, 1.6198042536507609], "isController": false}, {"data": ["GET JS - committee.js", 266, 0, 0.0, 65.04511278195491, 8, 627, 25.0, 173.60000000000002, 236.94999999999993, 617.66, 4.901870450566664, 17.668753743204643, 1.225467612641666], "isController": false}, {"data": ["GET JS - app.js", 230, 0, 0.0, 78.52608695652172, 10, 1373, 31.5, 194.40000000000003, 237.14999999999992, 1112.799999999999, 4.31908660707579, 10.40967358033501, 1.0544645036806128], "isController": false}, {"data": ["GET JS - state.js", 316, 0, 0.0, 82.20253164556966, 8, 2053, 32.0, 157.3, 232.5999999999999, 1236.1899999999953, 5.605321507760532, 28.623267738359203, 1.3794345898004434], "isController": false}, {"data": ["GET JS - components.js", 302, 0, 0.0, 81.74172185430469, 8, 2147, 27.5, 162.2999999999999, 224.6499999999997, 965.7299999999998, 5.390739352397272, 29.385846743243725, 1.3529492319981435], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4030, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
