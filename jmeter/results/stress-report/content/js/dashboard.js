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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9760804252368847, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9956709956709957, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.99800796812749, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.504950495049505, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9977064220183486, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9983333333333333, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [0.9982142857142857, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.9981549815498155, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 4125, 0, 0.0, 62.218909090909115, 4, 1225, 37.0, 144.0, 190.0, 321.21999999999935, 68.7706311893568, 300.42772597404223, 16.749344464797773], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 231, 0, 0.0, 77.51082251082256, 6, 520, 47.0, 173.0, 237.3999999999993, 502.68000000000035, 4.242969711441324, 32.427855308533694, 1.0275942269896956], "isController": false}, {"data": ["GET JS - resident.js", 259, 0, 0.0, 70.40154440154437, 8, 395, 44.0, 171.0, 223.0, 370.4, 4.691264105490047, 40.42162863505044, 1.1407468381513883], "isController": false}, {"data": ["GET CSS - responsive.css", 310, 0, 0.0, 50.83870967741931, 5, 487, 28.0, 106.80000000000007, 161.45, 316.7299999999992, 5.3584083798592985, 7.949583021839835, 1.3239036329144556], "isController": false}, {"data": ["GET JS - technician.js", 251, 0, 0.0, 62.65737051792828, 8, 696, 37.0, 147.60000000000008, 185.39999999999986, 328.6799999999996, 4.583972532690481, 23.690522357138942, 1.1236104547903427], "isController": false}, {"data": ["GET JS - navigation.js", 203, 0, 0.0, 75.1724137931034, 9, 362, 59.0, 160.79999999999998, 209.59999999999997, 309.88, 3.794534375116827, 26.28429523650417, 0.9301055939007066], "isController": false}, {"data": ["GET CSS - animations.css", 322, 0, 0.0, 53.711180124223596, 5, 355, 36.5, 123.69999999999999, 170.49999999999966, 214.69999999999982, 5.514737364914624, 6.027412189153779, 1.3625278841048827], "isController": false}, {"data": ["GET JS - firebase-config.js", 303, 0, 0.0, 50.95379537953795, 4, 378, 30.0, 123.60000000000002, 166.0, 284.5599999999998, 5.272499477970349, 5.515433589127862, 1.3181248694925871], "isController": false}, {"data": ["GET JS - mock-data.js", 291, 0, 0.0, 53.36426116838485, 6, 298, 28.0, 129.8, 167.39999999999998, 221.07999999999998, 5.1362609432363735, 16.959534294690766, 1.253969956844818], "isController": false}, {"data": ["GET Home Page (index.html)", 357, 0, 0.0, 81.06442577030808, 5, 495, 51.0, 184.39999999999998, 244.69999999999976, 418.78000000000014, 6.001613879362518, 14.378357651847555, 1.3773234977052653], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 202, 0, 0.0, 915.9059405940593, 284, 2104, 865.5, 1399.0, 1567.6999999999998, 1967.7599999999998, 3.7251502969055434, 249.20864328228157, 13.564468612842548], "isController": true}, {"data": ["GET CSS - style.css", 338, 0, 0.0, 63.337278106508904, 6, 480, 43.0, 142.20000000000005, 196.10000000000002, 363.05000000000007, 5.745661006000646, 49.26010537253302, 1.3915272748907814], "isController": false}, {"data": ["GET JS - committee.js", 218, 0, 0.0, 66.08256880733941, 5, 696, 43.0, 153.1, 198.5499999999998, 304.53000000000003, 4.042426939623201, 11.871206603016986, 0.9869206395564457], "isController": false}, {"data": ["GET JS - app.js", 191, 0, 0.0, 55.62303664921463, 5, 489, 34.0, 124.80000000000001, 158.39999999999998, 347.31999999999755, 3.596851342698957, 8.701009672422884, 0.8570622340024858], "isController": false}, {"data": ["GET JS - firebase-service.js", 300, 0, 0.0, 63.21999999999999, 6, 1225, 39.0, 133.90000000000003, 189.95, 344.60000000000036, 5.210866393385674, 25.3326473263913, 1.307805335058709], "isController": false}, {"data": ["GET JS - state.js", 280, 0, 0.0, 52.121428571428574, 6, 508, 30.0, 112.9, 166.79999999999995, 307.65999999999997, 4.996876951905059, 29.440409732756315, 1.200421611492817], "isController": false}, {"data": ["GET JS - components.js", 271, 0, 0.0, 61.1291512915129, 6, 603, 33.0, 143.20000000000022, 190.0, 344.1599999999994, 4.874276053095436, 22.782266223605166, 1.1947688372333538], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 4125, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
