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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9339040134717934, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9656084656084656, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9447115384615384, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9708029197080292, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.975, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9559748427672956, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9717314487632509, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9572490706319703, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [0.9669603524229075, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.8591772151898734, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.4506578947368421, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9570957095709571, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9707602339181286, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.986013986013986, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [0.9638297872340426, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [0.9638009049773756, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [0.971830985915493, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3411, 0, 0.0, 182.79917912635605, 4, 12026, 35.0, 202.0, 743.7999999999993, 3737.0, 49.55183985356712, 206.39465501383702, 12.06680387182765], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 189, 0, 0.0, 162.88888888888894, 8, 5889, 53.0, 194.0, 425.0, 3951.299999999988, 4.40251572327044, 33.29846097571628, 1.0662342767295598], "isController": false}, {"data": ["GET JS - resident.js", 208, 0, 0.0, 177.87980769230776, 7, 6230, 46.0, 242.29999999999987, 852.0999999999999, 2358.91, 4.667758802540338, 39.74894929843361, 1.135031193195844], "isController": false}, {"data": ["GET CSS - responsive.css", 274, 0, 0.0, 145.43430656934302, 4, 4747, 19.0, 178.5, 389.25, 4742.25, 4.250961896487527, 6.306127799390281, 1.0502864841907658], "isController": false}, {"data": ["GET JS - technician.js", 200, 0, 0.0, 109.64000000000001, 6, 2357, 44.0, 159.9, 258.94999999999976, 2330.8800000000056, 4.595588235294118, 23.10815698960248, 1.1264576631433822], "isController": false}, {"data": ["GET JS - navigation.js", 159, 0, 0.0, 210.0125786163521, 7, 6230, 47.0, 181.0, 778.0, 5016.200000000012, 3.893813978547289, 25.64828979832982, 0.9544407310696967], "isController": false}, {"data": ["GET CSS - animations.css", 283, 0, 0.0, 122.56890459363954, 5, 3245, 23.0, 169.79999999999987, 443.8000000000005, 3203.880000000001, 4.323911382734912, 4.72530915775401, 1.0683101365546217], "isController": false}, {"data": ["GET JS - firebase-config.js", 269, 0, 0.0, 155.1152416356875, 5, 3955, 22.0, 200.0, 743.0, 3941.6, 4.220998289632663, 4.414980694620973, 1.0552495724081659], "isController": false}, {"data": ["GET JS - mock-data.js", 227, 0, 0.0, 152.17180616740092, 5, 8071, 34.0, 157.80000000000007, 330.79999999999984, 3246.44, 4.179401259343815, 13.799514599136502, 1.0203616355819862], "isController": false}, {"data": ["GET Home Page (index.html)", 316, 0, 0.0, 463.31962025316426, 5, 5705, 64.0, 1720.5, 3140.899999999995, 5269.949999999997, 4.596430493534451, 10.903553483505215, 1.054844888652926], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 152, 0, 0.0, 1400.1842105263147, 362, 7124, 767.0, 4262.500000000006, 5802.799999999999, 6971.36, 3.3678239868832116, 216.63208427037864, 12.259512856446502], "isController": true}, {"data": ["GET CSS - style.css", 303, 0, 0.0, 282.32013201320143, 5, 12026, 49.0, 246.60000000000014, 992.8000000000031, 6953.279999999968, 4.587433762301288, 38.85027323050719, 1.111019114307343], "isController": false}, {"data": ["GET JS - committee.js", 171, 0, 0.0, 97.43859649122813, 6, 2333, 26.0, 139.8, 239.4000000000007, 1895.2400000000007, 4.130933687643435, 12.130677957784755, 1.0085287323348229], "isController": false}, {"data": ["GET JS - app.js", 143, 0, 0.0, 69.75524475524482, 5, 1724, 19.0, 139.99999999999994, 205.7999999999999, 1335.480000000002, 3.550237096253631, 8.411035178070458, 0.8459549330916855], "isController": false}, {"data": ["GET JS - firebase-service.js", 235, 0, 0.0, 152.75319148936168, 7, 5444, 26.0, 184.20000000000005, 602.2, 4957.799999999982, 3.912363067292645, 16.677358031165717, 0.9819114338810642], "isController": false}, {"data": ["GET JS - state.js", 221, 0, 0.0, 122.85067873303157, 6, 3737, 28.0, 203.20000000000027, 549.9, 2284.8, 4.754221791975906, 23.116600953264495, 1.1421275008067118], "isController": false}, {"data": ["GET JS - components.js", 213, 0, 0.0, 131.37089201877927, 5, 7502, 39.0, 192.79999999999998, 627.9999999999977, 1249.7399999999932, 4.65095966984737, 21.274570898475883, 1.140030153448916], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3411, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
