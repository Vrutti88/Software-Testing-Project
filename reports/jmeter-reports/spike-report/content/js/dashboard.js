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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.968937125748503, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET JS - manager.js"], "isController": false}, {"data": [0.9975, 500, 1500, "GET JS - resident.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - responsive.css"], "isController": false}, {"data": [0.9974619289340102, 500, 1500, "GET JS - technician.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - navigation.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET CSS - animations.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - mock-data.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET Home Page (index.html)"], "isController": false}, {"data": [0.503030303030303, 500, 1500, "Load FixMyFlat Static App Assets"], "isController": true}, {"data": [1.0, 500, 1500, "GET CSS - style.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - committee.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - app.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - state.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET JS - components.js"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 2507, 0, 0.0, 70.53211009174314, 9, 672, 60.0, 133.20000000000027, 186.5999999999999, 255.92000000000007, 56.49577464788732, 304.404511443662, 14.03312059859155], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET JS - manager.js", 182, 0, 0.0, 76.8186813186813, 12, 257, 74.0, 140.4000000000002, 190.94999999999996, 247.03999999999985, 4.7411884231640915, 44.198617858910566, 1.1760369721520305], "isController": false}, {"data": ["GET JS - resident.js", 200, 0, 0.0, 82.845, 12, 672, 59.5, 192.70000000000002, 234.29999999999984, 316.7800000000002, 5.206977349648529, 55.26820001301745, 1.2966593985941162], "isController": false}, {"data": ["GET CSS - responsive.css", 204, 0, 0.0, 65.52941176470591, 9, 232, 51.5, 134.0, 182.0, 209.74999999999994, 4.78670984091229, 7.979407908630156, 1.2107010242151204], "isController": false}, {"data": ["GET JS - technician.js", 197, 0, 0.0, 77.03553299492387, 10, 575, 70.0, 130.0, 179.2, 254.54000000000335, 5.130609162174128, 31.530198689025184, 1.2876626510534677], "isController": false}, {"data": ["GET JS - navigation.js", 166, 0, 0.0, 70.9879518072289, 10, 235, 72.5, 130.0, 179.20000000000016, 225.62000000000018, 4.326183836751714, 28.597596084933933, 1.0857707480910062], "isController": false}, {"data": ["GET CSS - animations.css", 204, 0, 0.0, 50.965686274509814, 9, 176, 37.5, 102.5, 113.0, 173.5999999999999, 4.788507581803671, 5.242106444533121, 1.2111557262569834], "isController": false}, {"data": ["GET JS - mock-data.js", 202, 0, 0.0, 70.93564356435654, 10, 317, 49.0, 140.40000000000003, 219.2999999999999, 312.0, 4.784009094353922, 19.229474055039788, 1.1960022735884805], "isController": false}, {"data": ["GET Home Page (index.html)", 214, 0, 0.0, 77.24766355140184, 9, 306, 73.5, 165.5, 204.25, 289.9999999999999, 4.825580084334904, 13.030008723814463, 1.1357078128171014], "isController": false}, {"data": ["Load FixMyFlat Static App Assets", 165, 0, 0.0, 928.0000000000006, 423, 1778, 914.0, 1156.6000000000001, 1223.7999999999997, 1560.2000000000012, 4.171301446051168, 290.97896317088436, 13.403293155589544], "isController": true}, {"data": ["GET CSS - style.css", 206, 0, 0.0, 56.490291262135905, 10, 412, 37.0, 108.30000000000001, 155.29999999999995, 242.24000000000046, 4.721305463879721, 52.764277078749544, 1.1711050662357902], "isController": false}, {"data": ["GET JS - committee.js", 177, 0, 0.0, 66.18079096045197, 11, 247, 58.0, 120.20000000000002, 167.29999999999993, 236.85999999999999, 4.609375, 16.609954833984375, 1.15234375], "isController": false}, {"data": ["GET JS - app.js", 154, 0, 0.0, 64.09090909090907, 9, 256, 69.5, 116.5, 135.0, 226.2999999999994, 4.003015258246472, 9.643983048919967, 0.97729864703283], "isController": false}, {"data": ["GET JS - state.js", 201, 0, 0.0, 77.39800995024873, 11, 269, 68.0, 169.40000000000003, 225.2999999999996, 263.91999999999996, 5.224171539961014, 26.671844541910332, 1.2856359649122806], "isController": false}, {"data": ["GET JS - components.js", 200, 0, 0.0, 79.55500000000005, 10, 297, 75.0, 174.8, 209.0, 254.92000000000007, 5.207112916243589, 28.379782407769014, 1.3068633002681664], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 2507, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
