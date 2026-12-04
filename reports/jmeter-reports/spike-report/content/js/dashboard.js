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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9738620199146515, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.6162162162162163, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.995475113122172, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9925742574257426, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2627, 0, 0.0, 53.7133612485725, 7, 985, 25.0, 123.0, 183.5999999999999, 453.1599999999994, 58.88682163591939, 317.573392247708, 14.621577707852325], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 199, 0, 0.0, 48.5778894472362, 9, 232, 31.0, 111.0, 144.0, 209.0, 5.219124550866795, 48.65916219445829, 1.294587535078287], "isController": false}, {"data": ["GET JS - resident.js", 200, 0, 0.0, 43.309999999999995, 9, 239, 23.0, 106.70000000000002, 133.89999999999998, 225.6800000000003, 5.24081547088727, 55.632484539594365, 1.3050858838635293], "isController": false}, {"data": ["GET CSS - responsive.css", 205, 0, 0.0, 57.243902439024396, 7, 475, 17.0, 150.00000000000003, 232.39999999999998, 466.21999999999997, 4.75947251114413, 7.938651415072436, 1.2038118949085252], "isController": false}, {"data": ["GET JS - technician.js", 200, 0, 0.0, 52.180000000000014, 10, 237, 31.5, 124.80000000000001, 140.84999999999997, 207.9000000000001, 5.24177696239025, 32.21850019656664, 1.3155631634123968], "isController": false}, {"data": ["GET JS - navigation.js", 185, 0, 0.0, 39.23243243243243, 9, 237, 22.0, 88.0, 106.09999999999997, 234.41999999999996, 4.8552607406240975, 32.09972188869643, 1.21855665072304], "isController": false}, {"data": ["GET CSS - animations.css", 208, 0, 0.0, 67.2740384615385, 8, 480, 20.0, 188.09999999999994, 264.6999999999991, 478.90999999999997, 4.815372149554347, 5.276218312304665, 1.217950572982984], "isController": false}, {"data": ["GET JS - mock-data.js", 204, 0, 0.0, 65.35784313725492, 10, 477, 23.0, 188.0, 253.25, 464.9, 4.816205113676606, 19.363590286139246, 1.2040512784191515], "isController": false}, {"data": ["GET Home Page (index.html)", 233, 0, 0.0, 47.93133047210301, 8, 461, 29.0, 113.19999999999996, 148.7999999999999, 310.39999999999986, 5.280931982502663, 14.264704944924185, 1.2428755935382243], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 185, 0, 0.0, 704.6162162162168, 348, 1809, 670.0, 985.0, 1099.5, 1707.5199999999984, 4.7604343574700225, 332.3421708947686, 15.317245356968247], "isController": true}, {"data": ["GET CSS - style.css", 221, 0, 0.0, 66.25791855203619, 10, 970, 21.0, 188.60000000000002, 262.0999999999998, 636.5200000000002, 5.02809819580006, 56.19783579192546, 1.2472040446613426], "isController": false}, {"data": ["GET JS - committee.js", 193, 0, 0.0, 44.86010362694299, 9, 212, 30.0, 104.6, 146.29999999999998, 191.32000000000005, 5.065749757211475, 18.259455423698785, 1.266437439302869], "isController": false}, {"data": ["GET JS - app.js", 176, 0, 0.0, 38.76704545454545, 8, 218, 21.5, 89.30000000000001, 123.0, 204.13999999999982, 4.630482254202952, 11.160185745481334, 1.1304888315925175], "isController": false}, {"data": ["GET JS - state.js", 202, 0, 0.0, 66.64851485148522, 8, 985, 20.0, 140.40000000000003, 225.09999999999997, 803.4299999999998, 4.874987933198185, 24.893859279973935, 1.1997040616854908], "isController": false}, {"data": ["GET JS - components.js", 201, 0, 0.0, 56.049751243781074, 9, 497, 29.0, 124.80000000000007, 164.4999999999999, 477.5799999999998, 4.861883798558367, 26.502964222219536, 1.2202188830366214], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2627, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
