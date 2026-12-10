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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9540957657301148, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9818181818181818, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [0.9852941176470589, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.988950276243094, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [0.9714285714285714, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [0.9877450980392157, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [0.9926108374384236, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [0.9682926829268292, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.40942028985507245, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [0.9853658536585366, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [0.9772727272727273, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [0.9595588235294118, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2389, 0, 0.0, 91.58853076601099, 8, 3863, 48.0, 180.0, 399.5, 653.0, 53.67212599132799, 288.2255185164903, 13.332883128608657], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 165, 0, 0.0, 88.50909090909093, 11, 713, 47.0, 170.8, 487.8999999999998, 711.02, 4.857512953367875, 45.28302602817357, 1.2048909083549222], "isController": false}, {"data": ["GET JS - resident.js", 191, 0, 0.0, 64.48167539267013, 11, 498, 39.0, 125.40000000000003, 146.1999999999996, 497.08, 5.1297201482515975, 54.44817215951818, 1.2774205447306224], "isController": false}, {"data": ["GET CSS - responsive.css", 204, 0, 0.0, 89.73039215686275, 8, 835, 32.0, 195.0, 384.0, 708.1499999999994, 5.18846329925225, 8.649127784983976, 1.312316400885091], "isController": false}, {"data": ["GET JS - technician.js", 181, 0, 0.0, 77.1546961325967, 11, 548, 53.0, 145.0000000000001, 233.90000000000006, 524.2200000000003, 5.317898695498884, 32.69676776060641, 1.334667934319544], "isController": false}, {"data": ["GET JS - navigation.js", 140, 0, 0.0, 122.66428571428575, 10, 707, 63.5, 447.1, 512.55, 696.3400000000001, 4.122375666205353, 27.250352426312535, 1.034619674037867], "isController": false}, {"data": ["GET CSS - animations.css", 204, 0, 0.0, 87.08333333333337, 8, 671, 37.0, 209.5, 382.75, 648.849999999999, 5.195202078080831, 5.702546031018412, 1.3140208381083351], "isController": false}, {"data": ["GET JS - mock-data.js", 203, 0, 0.0, 74.7832512315271, 9, 620, 46.0, 152.0, 228.99999999999991, 612.76, 5.235467065559395, 21.04412347836179, 1.3088667663898488], "isController": false}, {"data": ["GET Home Page (index.html)", 205, 0, 0.0, 152.19024390243908, 10, 3863, 58.0, 407.00000000000006, 506.5999999999998, 2842.1199999999976, 4.658879141857189, 12.579883620346802, 1.0964744855347484], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 138, 0, 0.0, 1232.3115942028987, 310, 4713, 1210.5, 1819.0000000000002, 2076.999999999999, 4332.359999999986, 3.558443567726464, 248.7373004821949, 11.479374967767722], "isController": true}, {"data": ["GET CSS - style.css", 205, 0, 0.0, 98.48292682926828, 11, 723, 44.0, 326.8, 419.09999999999985, 679.92, 5.094939854856348, 56.95485988138732, 1.2637839093100707], "isController": false}, {"data": ["GET JS - committee.js", 154, 0, 0.0, 104.72077922077914, 9, 706, 55.0, 300.5, 496.5, 697.1999999999998, 4.534746760895171, 16.354316199204945, 1.1336866902237928], "isController": false}, {"data": ["GET JS - app.js", 136, 0, 0.0, 139.72058823529414, 11, 677, 75.5, 445.49999999999994, 524.75, 670.7099999999999, 3.994830219715662, 9.63596742450946, 0.9753003466102691], "isController": false}, {"data": ["GET JS - state.js", 201, 0, 0.0, 58.66666666666666, 9, 357, 35.0, 124.0, 147.0999999999998, 327.5999999999993, 5.285301078096239, 26.98393948856166, 1.3006795621877465], "isController": false}, {"data": ["GET JS - components.js", 200, 0, 0.0, 55.93499999999998, 8, 360, 34.0, 119.0, 130.95, 223.5700000000004, 5.372300419039433, 29.295825722574406, 1.3483214918878264], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2389, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
