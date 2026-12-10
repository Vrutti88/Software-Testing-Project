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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9767317939609236, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-config.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.5183823529411765, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - firebase-service.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2679, 0, 0.0, 46.65397536394196, 4, 429, 30.0, 108.0, 136.0, 188.99999999999818, 60.6218320057929, 255.08403847132965, 14.772607139018374], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 151, 0, 0.0, 68.06622516556293, 7, 227, 53.0, 160.60000000000002, 168.4, 206.1999999999996, 3.855384772506766, 29.160960120065877, 0.9337259995914825], "isController": false}, {"data": ["GET JS - resident.js", 173, 0, 0.0, 61.10404624277458, 8, 235, 38.0, 138.0, 161.89999999999995, 233.51999999999998, 4.422629547255669, 37.662653066441706, 1.0754245676432241], "isController": false}, {"data": ["GET CSS - responsive.css", 200, 0, 0.0, 36.50500000000002, 4, 184, 19.0, 93.0, 105.0, 147.6600000000003, 5.135447425856977, 7.619945796957247, 1.2688166003338042], "isController": false}, {"data": ["GET JS - technician.js", 162, 0, 0.0, 51.32716049382715, 7, 212, 37.0, 125.40000000000003, 149.85, 189.95000000000016, 4.141951319288198, 20.82815656000716, 1.0152634581458375], "isController": false}, {"data": ["GET JS - navigation.js", 136, 0, 0.0, 29.5514705882353, 8, 161, 19.0, 60.09999999999998, 91.45000000000002, 154.33999999999992, 3.565623197525038, 23.48706806145456, 0.8739955298620942], "isController": false}, {"data": ["GET CSS - animations.css", 200, 0, 0.0, 39.80000000000001, 4, 142, 19.0, 104.9, 114.0, 139.97000000000003, 5.136766405547707, 5.615453841338128, 1.2691424810581737], "isController": false}, {"data": ["GET JS - firebase-config.js", 200, 0, 0.0, 38.47000000000001, 4, 429, 19.0, 101.80000000000001, 107.89999999999998, 290.1200000000008, 5.132679772109018, 5.3702917687856075, 1.2831699430272545], "isController": false}, {"data": ["GET JS - mock-data.js", 200, 0, 0.0, 38.78, 7, 428, 26.0, 89.80000000000001, 123.29999999999984, 183.80000000000018, 5.1229508196721305, 16.916443871670083, 1.2507204149590163], "isController": false}, {"data": ["GET Home Page (index.html)", 204, 0, 0.0, 54.34803921568628, 7, 305, 27.0, 148.5, 209.25, 287.39999999999986, 4.667017455560385, 11.072705347338198, 1.071044044977237], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 136, 0, 0.0, 707.9779411764702, 430, 1071, 688.0, 879.5999999999999, 958.2500000000003, 1061.0099999999998, 3.49058056567938, 224.9696017914891, 12.749501918536009], "isController": true}, {"data": ["GET CSS - style.css", 203, 0, 0.0, 50.25123152709359, 7, 207, 32.0, 110.0, 119.59999999999997, 201.32000000000014, 4.669028014168084, 39.54300971899581, 1.130780222181333], "isController": false}, {"data": ["GET JS - committee.js", 138, 0, 0.0, 37.86231884057971, 5, 184, 28.0, 87.10000000000001, 100.14999999999995, 157.479999999999, 3.6225226407665048, 10.638314780483004, 0.884404941593385], "isController": false}, {"data": ["GET JS - app.js", 135, 0, 0.0, 30.84444444444445, 5, 209, 16.0, 80.4, 96.19999999999999, 189.91999999999928, 3.5781494341222935, 8.477579207969997, 0.8526059198494527], "isController": false}, {"data": ["GET JS - firebase-service.js", 200, 0, 0.0, 46.99000000000001, 5, 210, 33.5, 108.9, 120.89999999999998, 204.4400000000005, 5.132548053481151, 21.880418246529114, 1.2881492673287653], "isController": false}, {"data": ["GET JS - state.js", 195, 0, 0.0, 54.55897435897438, 8, 205, 36.0, 138.00000000000003, 158.59999999999997, 176.19999999999976, 4.995516843858076, 24.291301075957477, 1.2000948667862177], "isController": false}, {"data": ["GET JS - components.js", 182, 0, 0.0, 57.02197802197802, 8, 357, 42.0, 125.10000000000005, 149.85, 213.40999999999784, 4.6535412937867555, 21.287789048517002, 1.1406629538481208], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2679, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
