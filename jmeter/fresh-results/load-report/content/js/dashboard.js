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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9858962693357598, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9930555555555556, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.9925373134328358, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9932432432432432, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.8153846153846154, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9931506849315068, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9924242424242424, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9921875, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9926470588235294, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1034, 0, 0.0, 31.93133462282399, 5, 691, 14.0, 74.0, 102.5, 342.0, 17.39335217332795, 77.01664230188568, 4.2373232173496165], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 66, 0, 0.0, 33.09090909090908, 8, 248, 18.0, 71.90000000000009, 124.85, 248.0, 1.256281407035176, 9.601340330915944, 0.30425565326633164], "isController": false}, {"data": ["GET JS - resident.js", 67, 0, 0.0, 28.28358208955224, 8, 250, 15.0, 69.80000000000004, 104.1999999999999, 250.0, 1.2460711562424447, 10.736539060611133, 0.30299972451598506], "isController": false}, {"data": ["GET CSS - responsive.css", 72, 0, 0.0, 38.888888888888914, 5, 563, 14.0, 80.60000000000002, 153.79999999999973, 563.0, 1.2628920227320564, 1.8735262148758156, 0.3120231267101663], "isController": false}, {"data": ["GET JS - technician.js", 67, 0, 0.0, 30.104477611940304, 6, 682, 13.0, 41.60000000000004, 91.19999999999985, 682.0, 1.2462797619047619, 6.440862019856771, 0.3054845900762649], "isController": false}, {"data": ["GET JS - navigation.js", 65, 0, 0.0, 28.692307692307686, 7, 342, 14.0, 55.59999999999999, 95.49999999999997, 342.0, 1.2475528770488657, 8.64160909729953, 0.3057966524797513], "isController": false}, {"data": ["GET CSS - animations.css", 73, 0, 0.0, 25.19178082191781, 6, 342, 12.0, 68.40000000000025, 92.29999999999997, 342.0, 1.2561949339207048, 1.3728708947807682, 0.31036847488470537], "isController": false}, {"data": ["GET JS - firebase-config.js", 72, 0, 0.0, 27.888888888888882, 5, 229, 11.5, 88.40000000000003, 122.34999999999988, 229.0, 1.2641781086490853, 1.3223390806615865, 0.3160445271622713], "isController": false}, {"data": ["GET JS - mock-data.js", 69, 0, 0.0, 27.507246376811597, 7, 195, 15.0, 76.0, 98.5, 195.0, 1.23476673645783, 4.077040524731125, 0.30145672276802493], "isController": false}, {"data": ["GET Home Page (index.html)", 74, 0, 0.0, 40.216216216216196, 6, 691, 15.5, 94.0, 156.25, 691.0, 1.244994784481308, 2.9825261722298864, 0.28571657651670646], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 65, 0, 0.0, 485.9384615384616, 184, 1119, 403.0, 832.7999999999997, 1019.2999999999997, 1119.0, 1.230151971081966, 82.41105202833135, 4.490830932171313], "isController": true}, {"data": ["GET CSS - style.css", 73, 0, 0.0, 38.95890410958905, 7, 529, 17.0, 82.60000000000005, 140.79999999999998, 529.0, 1.2559788032070471, 10.767944877800145, 0.30418236640170676], "isController": false}, {"data": ["GET JS - committee.js", 66, 0, 0.0, 34.7878787878788, 6, 682, 12.0, 77.00000000000004, 116.29999999999997, 682.0, 1.256353149448918, 3.689422006167552, 0.3067268431271772], "isController": false}, {"data": ["GET JS - app.js", 64, 0, 0.0, 31.0625, 5, 681, 12.5, 76.0, 92.0, 681.0, 1.2507572944556273, 3.0256280047489694, 0.298032011569505], "isController": false}, {"data": ["GET JS - firebase-service.js", 70, 0, 0.0, 33.557142857142864, 7, 477, 16.0, 68.39999999999999, 122.10000000000005, 477.0, 1.24117876520444, 6.033915763856874, 0.3115067799390049], "isController": false}, {"data": ["GET JS - state.js", 68, 0, 0.0, 29.0, 6, 220, 14.0, 77.4, 115.19999999999987, 220.0, 1.2429853583636463, 7.323424390388799, 0.2986078107006416], "isController": false}, {"data": ["GET JS - components.js", 68, 0, 0.0, 30.676470588235308, 6, 688, 13.0, 48.70000000000004, 101.39999999999992, 688.0, 1.243144424131627, 5.8103683443784275, 0.3047160648994515], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1034, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
