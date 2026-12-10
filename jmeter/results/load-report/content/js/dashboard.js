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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8619354838709677, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9021739130434783, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.8829787234042553, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9019607843137255, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.8936170212765957, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.8478260869565217, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9326923076923077, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.95, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [0.8979591836734694, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.8981481481481481, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.09782608695652174, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9326923076923077, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9347826086956522, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [0.9270833333333334, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9148936170212766, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 729, 0, 0.0, 250.40054869684477, 5, 3048, 61.0, 667.0, 1072.0, 2993.100000000003, 12.356979405034325, 52.572814698279515, 3.0098386250953473], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 46, 0, 0.0, 260.4130434782609, 9, 1793, 73.5, 697.9000000000002, 1069.35, 1793.0, 0.9069579447544313, 6.859851430183954, 0.21965387724521382], "isController": false}, {"data": ["GET JS - resident.js", 47, 0, 0.0, 342.95744680851055, 7, 3038, 77.0, 1071.4000000000005, 2524.3999999999933, 3038.0, 0.8977346525575888, 7.644864916004508, 0.2182968051629293], "isController": false}, {"data": ["GET CSS - responsive.css", 51, 0, 0.0, 277.2352941176471, 5, 3042, 29.0, 1041.8, 1218.8, 3042.0, 0.8919982509838216, 1.3232742129427197, 0.22038628662002624], "isController": false}, {"data": ["GET JS - technician.js", 47, 0, 0.0, 242.80851063829792, 9, 1088, 59.0, 915.4000000000004, 1080.1999999999998, 1088.0, 0.8873617037344711, 4.462031067099649, 0.21750760511460182], "isController": false}, {"data": ["GET JS - navigation.js", 46, 0, 0.0, 379.4782608695653, 8, 3012, 85.5, 1078.9, 2207.649999999998, 3012.0, 0.894697942194733, 5.893393427616991, 0.21930584325281052], "isController": false}, {"data": ["GET CSS - animations.css", 52, 0, 0.0, 199.8269230769231, 5, 3013, 25.5, 609.1, 918.2999999999993, 3013.0, 0.9013225174631238, 0.9850428669855962, 0.22269003605290072], "isController": false}, {"data": ["GET JS - firebase-config.js", 50, 0, 0.0, 144.38, 5, 690, 16.0, 538.3, 639.1499999999997, 690.0, 0.889521437466643, 0.9304359488969934, 0.22238035936666073], "isController": false}, {"data": ["GET JS - mock-data.js", 49, 0, 0.0, 286.9183673469388, 7, 3048, 61.0, 667.0, 1972.0, 3048.0, 0.8903263318555128, 2.939730642216004, 0.2173648271131623], "isController": false}, {"data": ["GET Home Page (index.html)", 54, 0, 0.0, 267.66666666666674, 7, 3021, 57.5, 651.0, 1198.0, 3021.0, 0.9153473234566226, 2.1714006403193546, 0.2100650595823304], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 46, 0, 0.0, 3769.0434782608704, 571, 6543, 4120.5, 6042.1, 6220.05, 6543.0, 0.8764909873861514, 56.458326634608056, 3.1984180290385273], "isController": true}, {"data": ["GET CSS - style.css", 52, 0, 0.0, 237.8269230769231, 8, 1656, 101.5, 621.8000000000004, 1090.75, 1656.0, 0.9105076079914552, 7.710963901437552, 0.22051356131043057], "isController": false}, {"data": ["GET JS - committee.js", 46, 0, 0.0, 236.0, 9, 2949, 38.5, 663.6000000000023, 1164.3, 2949.0, 0.9055831167808488, 2.659362172956532, 0.22108962812032443], "isController": false}, {"data": ["GET JS - app.js", 45, 0, 0.0, 214.84444444444446, 6, 1038, 56.0, 791.9999999999998, 997.0, 1038.0, 0.8842254185333648, 2.0950270609820794, 0.2106943380099033], "isController": false}, {"data": ["GET JS - firebase-service.js", 49, 0, 0.0, 217.63265306122452, 8, 1321, 57.0, 1027.0, 1183.0, 1321.0, 0.8984396486917618, 3.8298640078659307, 0.225487294642366], "isController": false}, {"data": ["GET JS - state.js", 48, 0, 0.0, 258.64583333333337, 8, 1313, 79.0, 667.0000000000006, 1222.3, 1313.0, 0.8803785627819962, 4.280758369327978, 0.21149719379333115], "isController": false}, {"data": ["GET JS - components.js", 47, 0, 0.0, 198.8085106382979, 8, 2181, 55.0, 632.6000000000001, 893.9999999999981, 2181.0, 0.8992633693676456, 4.113520789486272, 0.22042490792117095], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 729, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
