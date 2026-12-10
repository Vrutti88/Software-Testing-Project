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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.995058400718778, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.9153846153846154, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1048, 0, 0.0, 24.334923664122154, 5, 405, 13.0, 66.0, 93.0, 116.0, 17.626480086114103, 78.20477603711147, 4.2939940617851855], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 67, 0, 0.0, 26.14925373134329, 7, 115, 13.0, 77.40000000000005, 94.0, 115.0, 1.2558575445173383, 9.598666676429241, 0.30415299906279286], "isController": false}, {"data": ["GET JS - resident.js", 68, 0, 0.0, 28.088235294117645, 8, 118, 18.0, 73.00000000000001, 89.94999999999997, 118.0, 1.2503907471084714, 10.774205059485501, 0.30405009377930603], "isController": false}, {"data": ["GET CSS - responsive.css", 73, 0, 0.0, 23.068493150684933, 5, 114, 10.0, 67.60000000000001, 103.69999999999997, 114.0, 1.2807242232319864, 1.9005096306514149, 0.31642893406024664], "isController": false}, {"data": ["GET JS - technician.js", 67, 0, 0.0, 26.776119402985078, 7, 116, 14.0, 76.20000000000002, 96.99999999999989, 116.0, 1.2558104663367822, 6.490556674304619, 0.3078207295415355], "isController": false}, {"data": ["GET JS - navigation.js", 66, 0, 0.0, 25.80303030303031, 6, 117, 14.0, 93.20000000000002, 109.6, 117.0, 1.261443779744271, 8.738275501232774, 0.30920155148028516], "isController": false}, {"data": ["GET CSS - animations.css", 73, 0, 0.0, 21.657534246575345, 5, 155, 11.0, 63.00000000000017, 89.49999999999999, 155.0, 1.2822990040225544, 1.4019656062815085, 0.3168180156422913], "isController": false}, {"data": ["GET JS - firebase-config.js", 72, 0, 0.0, 18.805555555555557, 5, 110, 10.0, 51.50000000000004, 89.09999999999997, 110.0, 1.2761432116270826, 1.3353912342697625, 0.31903580290677064], "isController": false}, {"data": ["GET JS - mock-data.js", 71, 0, 0.0, 19.845070422535215, 5, 95, 12.0, 50.99999999999997, 75.19999999999976, 95.0, 1.2714444325059993, 4.198648642598761, 0.31041123840478496], "isController": false}, {"data": ["GET Home Page (index.html)", 75, 0, 0.0, 30.82666666666668, 5, 405, 11.0, 84.60000000000002, 110.80000000000001, 405.0, 1.2615855607327289, 3.0229758385338696, 0.28952403005096805], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 65, 0, 0.0, 364.9692307692307, 136, 741, 341.0, 583.2, 678.4, 741.0, 1.2514198802487437, 83.88952203581948, 4.573059757705859], "isController": true}, {"data": ["GET CSS - style.css", 74, 0, 0.0, 26.716216216216214, 7, 114, 15.5, 72.0, 96.5, 114.0, 1.2751145880001378, 10.93257293138505, 0.3088168142812834], "isController": false}, {"data": ["GET JS - committee.js", 66, 0, 0.0, 20.3030303030303, 6, 93, 11.0, 59.10000000000003, 77.54999999999998, 93.0, 1.2614920009939028, 3.7049234623177045, 0.30798144555515206], "isController": false}, {"data": ["GET JS - app.js", 65, 0, 0.0, 22.29230769230769, 6, 109, 12.0, 64.8, 91.29999999999993, 109.0, 1.26970484245893, 3.071861631473053, 0.30254685699216693], "isController": false}, {"data": ["GET JS - firebase-service.js", 72, 0, 0.0, 25.52777777777777, 6, 124, 13.0, 79.50000000000001, 106.19999999999993, 124.0, 1.2759622882257036, 6.203546305690438, 0.32023662897852134], "isController": false}, {"data": ["GET JS - state.js", 70, 0, 0.0, 27.228571428571435, 6, 160, 15.0, 73.6, 104.85000000000004, 160.0, 1.2655710437345193, 7.456875949178283, 0.3040336687096599], "isController": false}, {"data": ["GET JS - components.js", 69, 0, 0.0, 21.65217391304347, 6, 108, 13.0, 52.0, 88.5, 108.0, 1.2570137724987247, 5.875671204364934, 0.30811568056365224], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1048, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
