/* ShiFt Pay-Per-Show Client Onboarding form v5.1, served by n8n. */
(function(){
  var host = document.getElementById("ppsof-host");
  if (!host || host.getAttribute("data-loaded")) return; host.setAttribute("data-loaded","1");
  host.innerHTML = "<!-- ShiFt Pay-Per-Show Client Onboarding \u00b7 Form v5.1 (GHL Custom Code embed). All CSS is scoped to #ppsof. All fields are optional. -->\n<style>\n#ppsof{--o:#FF8A3D;background:#F0EDE8;margin:0;padding:32px 0;font-family:\"Helvetica Neue\", Helvetica, Arial, -apple-system, \"Segoe UI\", sans-serif;color:#1A1A18;display:flex;flex-direction:column;align-items:center;gap:32px;color-scheme:light only;text-align:left;line-height:normal}\n#ppsof *,#ppsof *::before,#ppsof *::after{box-sizing:border-box}\n#ppsof [hidden]{display:none !important}\n#ppsof .page{width:8.5in;max-width:100%;min-height:11in;background:#FAF8F5;border:1px solid #E8E4DE;border-radius:12px;padding:0.66in 0.68in 0.38in;display:flex;flex-direction:column;position:relative}\n#ppsof .bar{width:47px;height:6px;border-radius:6px;background:#FF8A3D;margin-bottom:16px}\n#ppsof .brand{font-size:14.5px;font-weight:700;color:#4B4B48}\n#ppsof .brand .wm{font-weight:800;letter-spacing:-0.02em;color:#1A1A18}\n#ppsof .brand .wf{color:#FF8A3D}\n#ppsof .brand .sep{color:#78746E;font-weight:400}\n#ppsof h1{margin:12px 0 0;padding:0;font-family:inherit;font-size:45px;line-height:1.1;font-weight:700;letter-spacing:-0.02em;color:#1A1A18;text-transform:none}\n#ppsof .sub{margin:16px 0 0;font-size:14px;color:#4B4B48}\n#ppsof .intro{margin:30px 0 0;font-size:14px;color:#1A1A18}\n#ppsof .warn{margin:6px 0 0;font-size:12px;color:#4B4B48}\n#ppsof .fields{margin-top:28px;display:flex;flex-direction:column;gap:20px}\n#ppsof .row{display:flex;gap:28px}\n#ppsof .f{display:flex;flex-direction:column;flex:1;min-width:0;margin:0;font-weight:400}\n#ppsof .lb{font-size:13.5px;font-weight:700;margin-bottom:9px;color:#1A1A18}\n#ppsof .rq{color:#B35A13}\n#ppsof .hint{font-size:11.5px;color:#4B4B48;margin:-6px 0 9px}\n#ppsof input,#ppsof textarea,#ppsof select{display:block;width:100%;max-width:none;margin:0;font:13.5px \"Helvetica Neue\", Helvetica, Arial, -apple-system, \"Segoe UI\", sans-serif;color:#1A1A18;background:#FFFFFF;border:1px solid #E8E4DE;border-radius:9px;padding:9px 10px;box-shadow:none;-webkit-appearance:auto;appearance:auto}\n#ppsof input,#ppsof select{height:39px}\n#ppsof select{padding:0 28px 0 10px;-webkit-appearance:none;appearance:none;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%234B4B48' d='M1 1l5 5 5-5'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 10px center;background-size:12px}\n#ppsof textarea{resize:vertical;height:96px;min-height:0}\n#ppsof input:focus,#ppsof textarea:focus,#ppsof select:focus{outline:2px solid #FF8A3D;outline-offset:2px}\n#ppsof .f.bad input,#ppsof .f.bad textarea,#ppsof .f.bad select,#ppsof .f.bad .drop{border-color:#B35A13}\n#ppsof .err{font-size:11.5px;color:#B35A13;margin-top:6px}\n#ppsof .drop{width:100%;min-height:150px;background:#FFFFFF;border:1px dashed #78746E;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:10px}\n#ppsof .drop.over{border-color:#FF8A3D;background:#FFF6EF}\n#ppsof .drop:focus{outline:2px solid #FF8A3D;outline-offset:2px}\n#ppsof .ph{display:flex;flex-direction:column;align-items:center;text-align:center;padding:6px;font-size:12.5px;color:#4B4B48}\n#ppsof .ph b{font-size:26px;font-weight:400;line-height:1;margin-bottom:4px}\n#ppsof .thumbs{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px}\n#ppsof .thumbs:empty{display:none}\n#ppsof .th{position:relative;width:110px;background:#FFFFFF;border:1px solid #E8E4DE;border-radius:9px;padding:6px;font-size:11px;color:#4B4B48}\n#ppsof .th .im{width:96px;height:72px;border-radius:6px;background:#F0EDE8 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:11px;color:#78746E}\n#ppsof .th .nm{margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#ppsof .th button{position:absolute;top:-8px;right:-8px;width:22px;height:22px;border-radius:50%;border:1px solid #E8E4DE;background:#FFFFFF;color:#1A1A18;font:700 13px/1 Arial,sans-serif;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}\n#ppsof .note{margin:auto 0 0;padding-top:20px;font-size:12px;color:#4B4B48}\n#ppsof .nav{margin-top:28px;display:flex;justify-content:space-between;gap:12px}\n#ppsof .note+.nav{margin-top:20px}\n#ppsof .btn{font:700 14px \"Helvetica Neue\", Helvetica, Arial, sans-serif;border-radius:9px;padding:11px 22px;cursor:pointer;border:1px solid #E8E4DE;background:#FFFFFF;color:#1A1A18;margin:0;text-transform:none;letter-spacing:0}\n#ppsof .btn.pri{background:#FF8A3D;border-color:#FF8A3D;color:#1A1A18;margin-left:auto}\n#ppsof .btn:disabled{opacity:.6;cursor:default}\n#ppsof .msg{font-size:12.5px;color:#B35A13;margin-top:10px;text-align:right}\n#ppsof footer{margin-top:auto;border-top:1px solid #E8E4DE;padding-top:14px;display:flex;justify-content:space-between;font-size:12.5px;color:#4B4B48;background:none}\n#ppsof .nav+footer{margin-top:26px}\n#ppsof .ver{margin-top:8px;font:10.5px/1.4 SFMono-Regular, Consolas, Menlo, monospace;letter-spacing:.06em;color:#78746E}\n#ppsof .page.done{min-height:0}\n#ppsof .bht textarea.bhah{height:76px;min-height:76px;resize:vertical;line-height:1.35;padding:8px}\n#ppsof .bh > .lb{margin-bottom:9px}\n#ppsof .bhw{width:100%;overflow-x:auto}\n#ppsof .bht{width:100%;border-collapse:separate;border-spacing:0;background:#FFFFFF;border:1px solid #E8E4DE;border-radius:10px;overflow:hidden;table-layout:fixed}\n#ppsof .bht th,#ppsof .bht td{padding:8px 8px;border-bottom:1px solid #E8E4DE;text-align:left;vertical-align:middle;font-size:12.5px;font-weight:400;color:#1A1A18}\n#ppsof .bht thead th{background:#F0EDE8;font-weight:700;font-size:12px;color:#4B4B48;line-height:1.3}\n#ppsof .bht tbody tr:last-child th,#ppsof .bht tbody tr:last-child td{border-bottom:0}\n#ppsof .bht .bhd{font-weight:700;font-size:13px}\n#ppsof .bht th:nth-child(1),#ppsof .bht td:nth-child(1){width:17%}\n#ppsof .bht th:nth-child(2),#ppsof .bht td:nth-child(2){width:13%}\n#ppsof .bht th:nth-child(3),#ppsof .bht td:nth-child(3){width:18%}\n#ppsof .bht th:nth-child(4),#ppsof .bht td:nth-child(4){width:18%}\n#ppsof .bht th:nth-child(5),#ppsof .bht td:nth-child(5){width:34%}\n#ppsof .bht input,#ppsof .bht select{font-size:13px;padding:8px 8px;min-width:0}\n#ppsof .bht select{padding-right:24px;background-position:right 8px center}\n@media(max-width:600px){\n#ppsof .bht{display:block;background:none;border:0;border-radius:0;overflow:visible}\n#ppsof .bht thead{display:none}\n#ppsof .bht tbody{display:block}\n#ppsof .bht tr{display:block;background:#FFFFFF;border:1px solid #E8E4DE;border-radius:10px;padding:10px 12px 12px;margin-bottom:10px}\n#ppsof .bht td,#ppsof .bht th{display:block;width:100% !important;border:0;padding:5px 0}\n#ppsof .bht .bhd{font-size:15px;padding:2px 0 6px;border-bottom:1px solid #E8E4DE;margin-bottom:4px}\n#ppsof .bht td[data-label]::before{content:attr(data-label);display:block;font-size:11.5px;font-weight:700;color:#4B4B48;margin-bottom:4px}\n}\n#ppsof .qgroup{display:flex;flex-direction:column;gap:16px;margin-top:-4px;padding:4px 0 0 16px;border-left:3px solid #E8E4DE}\n#ppsof textarea.tall{height:140px;min-height:140px}\n#ppsof textarea.script{height:260px;min-height:220px}\n#ppsof .promote{display:flex;flex-direction:column;gap:12px}\n#ppsof .promote > .lb{margin-bottom:0}\n#ppsof .promote > .hint{margin:0 0 4px}\n#ppsof .row.city-state{align-items:flex-start}\n#ppsof .row.city-state .hint{min-height:1.35em}\n@media(max-width:8.7in){#ppsof{padding:12px 0;gap:14px}#ppsof .page{width:calc(100% - 24px);min-height:0;padding:28px 20px 18px}#ppsof h1{font-size:32px}#ppsof .row,#ppsof .row.city-state{flex-direction:column;gap:20px;align-items:stretch}#ppsof .row.city-state .f{width:100%;max-width:100%;flex:none}}\n#ppsof .tb{width:8.5in;max-width:100%;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#FAF8F5;border:1px solid #E8E4DE;border-radius:12px;padding:10px 14px}\n#ppsof .tabs{display:flex;flex-wrap:wrap;gap:8px}\n#ppsof .tab{font:700 13px \"Helvetica Neue\", Helvetica, Arial, sans-serif;border:1px solid #E8E4DE;background:#FFFFFF;color:#1A1A18;border-radius:999px;padding:8px 14px;cursor:pointer;margin:0;text-transform:none;letter-spacing:0}\n#ppsof .tab.on{background:#FF8A3D;border-color:#FF8A3D}\n#ppsof .tab.bad{border-color:#B35A13;color:#B35A13}\n#ppsof .tab.on.bad{color:#1A1A18}\n#ppsof .acts{display:flex;gap:8px;margin-left:auto}\n#ppsof .btn.sm{padding:8px 14px;font-size:13px}\n#ppsof .pv{display:none}\n@media print{\nbody *{visibility:hidden !important}\n#ppsof{background:#fff !important;padding:0 !important;display:block !important}\n#ppsof .pv,#ppsof .pv *{visibility:visible !important}\n#ppsof .pv{display:block !important;position:absolute;left:0;top:0;width:100%;color:#000;font:12px/1.4 Helvetica,Arial,sans-serif;padding:0 8px}\n#ppsof .pv h2{font-size:20px;margin:0 0 4px}\n#ppsof .pv h3{font-size:14px;margin:16px 0 6px;border-bottom:1px solid #999;padding-bottom:3px;color:#B35A13}\n#ppsof .pv .q{font-weight:700;margin-top:8px}\n#ppsof .pv .a{white-space:pre-wrap;word-wrap:break-word}\n#ppsof .pv .pt{display:inline-block;width:110px;margin:6px 8px 0 0;vertical-align:top;font-size:10px;word-break:break-all}\n#ppsof .pv .pt img{width:110px;height:80px;object-fit:cover;display:block}\n#ppsof .pv table.bhp{border-collapse:collapse;width:100%;margin:4px 0 8px;font-size:11px}\n#ppsof .pv table.bhp th,#ppsof .pv table.bhp td{border:1px solid #999;padding:3px 5px;text-align:left;vertical-align:top}\n#ppsof .pv table.bhp th{background:#F0EDE8}\n}\n@media(max-width:8.7in){#ppsof .acts{margin-left:0}}\n#ppsof .btn.done-btn{background:#1A1A18;border-color:#1A1A18;color:#FFFFFF}\n#ppsof .btn.done-btn.arm{background:#B35A13;border-color:#B35A13}\n#ppsof .btn.pri+.btn.done-btn{margin-left:0}\n#ppsof .lockbar{width:8.5in;max-width:100%;background:#1A1A18;color:#FFFFFF;border-radius:12px;padding:12px 16px;font-size:13.5px;font-weight:700}\n#ppsof .msg.ok{color:#2E7D32}\n#ppsof.locked .drop{display:none}\n#ppsof.locked input,#ppsof.locked textarea,#ppsof.locked select{background:#F5F3F0;color:#4B4B48}\n</style>\n<div id=\"ppsof\">\n<div class=\"tb\" data-toolbar><div class=\"tabs\" data-tabs><button type=\"button\" class=\"tab on\" data-goto=\"0\">1. Business</button><button type=\"button\" class=\"tab\" data-goto=\"1\">2. Qualification</button><button type=\"button\" class=\"tab\" data-goto=\"2\">3. Routing</button></div><div class=\"acts\"><button type=\"button\" class=\"btn sm\" data-print>Print</button><button type=\"button\" class=\"btn sm\" data-pdf>Download PDF</button></div></div>\n<div class=\"lockbar\" data-lock hidden></div>\n<form id=\"ppsof-form\" novalidate autocomplete=\"on\">\n<section class=\"page\" data-step=\"1\"><div class=\"bar\"></div><div class=\"brand\"><span class=\"wm\">Shi<span class=\"wf\">F</span>t</span> <span class=\"sep\">|</span> Pay-Per-Show\u2122</div><h1>Business and territory</h1><p class=\"sub\">Tell us who you are and where you want homeowner appointments.</p><p class=\"intro\">Fill this in so we can set up your campaign.</p><p class=\"warn\">Do not enter passwords, login codes, payment details, or homeowner information.</p><div class=\"fields\">\n<div class=\"promote\"><span class=\"lb\">Products or services you want to promote (up to 2)</span><div class=\"hint\">Type one or two. You can leave a line blank.</div><label class=\"f\"><span class=\"lb\">Product or service 1</span><input type=\"text\" name=\"promote_product_1\" autocomplete=\"off\"></label><label class=\"f\"><span class=\"lb\">Product or service 2</span><input type=\"text\" name=\"promote_product_2\" autocomplete=\"off\"></label></div>\n<label class=\"f\"><span class=\"lb\">Business name as customers know it</span><input type=\"text\" name=\"business_name\" autocomplete=\"organization\"></label>\n<div class=\"row\"><label class=\"f half\"><span class=\"lb\">Primary contact and role</span><input type=\"text\" name=\"primary_contact_role\"></label><label class=\"f half\"><span class=\"lb\">Work email</span><input type=\"email\" name=\"work_email\" autocomplete=\"email\"></label></div>\n<div class=\"row\"><label class=\"f half\"><span class=\"lb\">Business phone</span><input type=\"tel\" name=\"business_phone\" autocomplete=\"tel\"></label><label class=\"f half\"><span class=\"lb\">Company website</span><input type=\"url\" name=\"company_website\" autocomplete=\"url\"></label></div>\n<label class=\"f\"><span class=\"lb\">Google Business Profile / Google Maps listing URL or status</span><div class=\"hint\">If you don&#39;t have the link, enter the listing name and city, or say &#39;No listing yet&#39;.</div><input type=\"text\" name=\"gbp_listing\"></label>\n<div class=\"row city-state\"><label class=\"f half\"><span class=\"lb\">Service city</span><div class=\"hint\">Choose the one city you want appointments in first.</div><input type=\"text\" name=\"service_city\"></label><label class=\"f half\"><span class=\"lb\">Service state</span><div class=\"hint\" aria-hidden=\"true\">&nbsp;</div><select name=\"service_state\"><option value=\"\">Select state</option><option>AL</option><option>AK</option><option>AZ</option><option>AR</option><option>CA</option><option>CO</option><option>CT</option><option>DE</option><option>DC</option><option>FL</option><option>GA</option><option>HI</option><option>ID</option><option>IL</option><option>IN</option><option>IA</option><option>KS</option><option>KY</option><option>LA</option><option>ME</option><option>MD</option><option>MA</option><option>MI</option><option>MN</option><option>MS</option><option>MO</option><option>MT</option><option>NE</option><option>NV</option><option>NH</option><option>NJ</option><option>NM</option><option>NY</option><option>NC</option><option>ND</option><option>OH</option><option>OK</option><option>OR</option><option>PA</option><option>RI</option><option>SC</option><option>SD</option><option>TN</option><option>TX</option><option>UT</option><option>VT</option><option>VA</option><option>WA</option><option>WV</option><option>WI</option><option>WY</option></select></label></div>\n</div><div class=\"nav\"><button type=\"button\" class=\"btn pri\" data-next>Next</button></div><footer><span>Client onboarding</span><span>1 / 3</span></footer><div class=\"ver\">ShiFt Pay-Per-Show Client Onboarding \u00b7 Form v5</div></section>\n<section class=\"page\" data-step=\"2\" hidden><div class=\"bar\"></div><div class=\"brand\"><span class=\"wm\">Shi<span class=\"wf\">F</span>t</span> <span class=\"sep\">|</span> Pay-Per-Show\u2122</div><h1>Qualification and booking</h1><p class=\"sub\">Define what makes a good appointment, and when your team can take it.</p><div class=\"fields\">\n<label class=\"f\"><span class=\"lb\">Describe your current appointment scheduling process for qualifying and scheduling new leads (inbound calls or outbound calls).</span><textarea name=\"scheduling_process\" class=\"tall\"></textarea></label>\n<label class=\"f\"><span class=\"lb\">Do you have different criteria for booking appointments? For example, do certain jobs require a specific sales team or rep? Do jobs get booked on one scheduling calendar and then manually assigned to a sales rep? Etc.</span><textarea name=\"booking_criteria_differences\" class=\"tall\"></textarea></label>\n<div class=\"qgroup\">\n<label class=\"f\"><span class=\"lb\">Qualification criteria:</span><div class=\"hint\">Examples: Project Type, Homeowner, etc.</div><textarea name=\"qualification_criteria\"></textarea></label>\n<label class=\"f\"><span class=\"lb\">DQ criteria:</span><div class=\"hint\">Examples: outside your territory, Repair-only work, etc.</div><textarea name=\"decline_rules\"></textarea></label>\n</div>\n<label class=\"f\"><span class=\"lb\">Provide your sales script that you currently use to qualify and book new leads into appointments.</span><textarea name=\"sales_script\" class=\"script\"></textarea></label>\n<label class=\"f\"><span class=\"lb\">Phone number for live transfer requests</span><div class=\"hint\">The number we call to connect a qualified homeowner to your team live. Include who answers it.</div><input type=\"tel\" name=\"live_transfer_phone\"></label>\n</div><div class=\"nav\"><button type=\"button\" class=\"btn\" data-back>Back</button><button type=\"button\" class=\"btn pri\" data-next>Next</button></div><footer><span>Client onboarding</span><span>2 / 3</span></footer><div class=\"ver\">ShiFt Pay-Per-Show Client Onboarding \u00b7 Form v5</div></section>\n<section class=\"page\" data-step=\"3\" hidden><div class=\"bar\"></div><div class=\"brand\"><span class=\"wm\">Shi<span class=\"wf\">F</span>t</span> <span class=\"sep\">|</span> Pay-Per-Show\u2122</div><h1>Routing and follow-up</h1><p class=\"sub\">Tell us where bookings go and how we will confirm what happened.</p><div class=\"fields\">\n<label class=\"f\"><span class=\"lb\">Booking notification recipients and channels</span><div class=\"hint\">List Contact name, email, mobile phone for notifications</div><textarea name=\"notification_recipients\"></textarea></label>\n<div class=\"f bh\" data-bh><span class=\"lb\">Business Hours</span><div class=\"bhw\"><table class=\"bht\"><thead><tr><th scope=\"col\">Day</th><th scope=\"col\">Open (Y/N)</th><th scope=\"col\">Open Time</th><th scope=\"col\">Close Time</th><th scope=\"col\">A.H. Contact (Name, email and mobile)</th></tr></thead><tbody>\n<tr data-day=\"sunday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Sunday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_sunday_open\" aria-label=\"Sunday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_sunday_open_time\" aria-label=\"Sunday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_sunday_close_time\" aria-label=\"Sunday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_sunday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Sunday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"monday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Monday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_monday_open\" aria-label=\"Monday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_monday_open_time\" aria-label=\"Monday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_monday_close_time\" aria-label=\"Monday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_monday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Monday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"tuesday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Tuesday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_tuesday_open\" aria-label=\"Tuesday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_tuesday_open_time\" aria-label=\"Tuesday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_tuesday_close_time\" aria-label=\"Tuesday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_tuesday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Tuesday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"wednesday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Wednesday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_wednesday_open\" aria-label=\"Wednesday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_wednesday_open_time\" aria-label=\"Wednesday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_wednesday_close_time\" aria-label=\"Wednesday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_wednesday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Wednesday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"thursday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Thursday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_thursday_open\" aria-label=\"Thursday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_thursday_open_time\" aria-label=\"Thursday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_thursday_close_time\" aria-label=\"Thursday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_thursday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Thursday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"friday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Friday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_friday_open\" aria-label=\"Friday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_friday_open_time\" aria-label=\"Friday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_friday_close_time\" aria-label=\"Friday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_friday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Friday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n<tr data-day=\"saturday\"><th scope=\"row\" class=\"bhd\" data-label=\"Day\">Saturday</th><td data-label=\"Open (Y/N)\"><select name=\"bh_saturday_open\" aria-label=\"Saturday open (Y/N)\"><option value=\"\"></option><option value=\"Y\">Y</option><option value=\"N\">N</option></select></td><td data-label=\"Open Time\"><input type=\"time\" name=\"bh_saturday_open_time\" aria-label=\"Saturday open time\"></td><td data-label=\"Close Time\"><input type=\"time\" name=\"bh_saturday_close_time\" aria-label=\"Saturday close time\"></td><td data-label=\"A.H. Contact (Name, email and mobile)\"><textarea name=\"bh_saturday_ah\" rows=\"2\" class=\"bhah\" aria-label=\"Saturday after-hours contact (name, email and mobile)\" autocomplete=\"off\"></textarea></td></tr>\n</tbody></table></div></div>\n<label class=\"f\"><span class=\"lb\">Who/How are records attended, no-show, or rescheduled?</span><div class=\"hint\">Include the CRM or reporting location, owner and how soon outcomes are updated.</div><textarea name=\"outcome_recorder\"></textarea></label>\n<div class=\"f\" data-photos><span class=\"lb\">Upload photos of jobs</span><div class=\"hint\">For example, before and after, or just completed. JPG, PNG or HEIC. You can skip this.</div><div class=\"drop\" tabindex=\"0\" role=\"button\" aria-label=\"Upload photos\"><span class=\"ph\"><b>+</b>Click or drag and drop.</span></div><div class=\"hint\" data-existing hidden style=\"margin:10px 0 0\"></div><input type=\"file\" multiple accept=\".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif\" hidden><div class=\"thumbs\"></div></div>\n</div><p class=\"note\">Submitting these details does not activate campaigns or authorize charges.</p><div class=\"nav\"><button type=\"button\" class=\"btn\" data-back>Back</button><button type=\"submit\" class=\"btn pri\" data-submit>Send</button><button type=\"button\" class=\"btn done-btn\" data-complete hidden>Mark complete</button></div><div class=\"msg\" data-msg hidden></div><footer><span>Client onboarding</span><span>3 / 3</span></footer><div class=\"ver\">ShiFt Pay-Per-Show Client Onboarding \u00b7 Form v5</div></section>\n</form>\n<section class=\"page done\" data-done hidden><div class=\"bar\"></div><div class=\"brand\"><span class=\"wm\">Shi<span class=\"wf\">F</span>t</span> <span class=\"sep\">|</span> Pay-Per-Show\u2122</div><h1>Thank you</h1><p class=\"sub\">We received your onboarding details. A PDF copy was saved to your ShiFt client folder. You can print or download it with the buttons above.</p><div class=\"ver\" style=\"margin-top:28px\">ShiFt Pay-Per-Show Client Onboarding \u00b7 Form v5</div></section>\n<div class=\"pv\" data-pv></div>\n</div>\n";

(function(){
  var ENDPOINT = "https://shiftnowai.app.n8n.cloud/webhook/shift-client-onboarding-d1d18e66-ed2c-42d6-9957-b4cf52e80a10";
  var COMPLETE = "https://shiftnowai.app.n8n.cloud/webhook/shift-onboarding-complete-4b7e2c91-6a0d-4f3e-9c58-1d2e7f6a8b30";
  var PREFILL = "https://shiftnowai.app.n8n.cloud/webhook/shift-client-onboarding-prefill-d1d18e66-ed2c-42d6-9957-b4cf52e80a10";
  var qs = new URLSearchParams(location.search), EC = qs.get("c") || "", ET = qs.get("t") || "", SK = qs.get("s") || "", STAFF = !!(SK && EC && ET), existing = 0, locked = false;
  var MAX_BYTES = 4.5 * 1024 * 1024, MAX_DIM = 3000;
  var root = document.getElementById("ppsof"); if (!root || root.getAttribute("data-init")) return; root.setAttribute("data-init", "1");
  var form = root.querySelector("#ppsof-form");
  var pages = [].slice.call(root.querySelectorAll("section[data-step]"));
  var done = root.querySelector("[data-done]");
  var photoBox = root.querySelector("[data-photos]"), drop = photoBox.querySelector(".drop"), picker = photoBox.querySelector("input[type=file]"), thumbs = photoBox.querySelector(".thumbs");
  var files = [], step = 0;
  var OK_EXT = /\.(jpe?g|png|heic|heif)$/i, OK_TYPE = /^image\/(jpeg|png|heic|heif)$/i;

  function setErr(box, text){
    var e = box.querySelector(".err");
    if (!text){ box.classList.remove("bad"); if (e) e.remove(); return; }
    box.classList.add("bad");
    if (!e){ e = document.createElement("div"); e.className = "err"; box.appendChild(e); }
    e.textContent = text;
  }
  function validateField(el){
    var box = el.closest(".f"), v = (el.value || "").trim();
    if (el.required && !v){ setErr(box, "Required"); return false; }
    if (v && el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){ setErr(box, "Enter a valid email"); return false; }
    if (v && el.type === "tel" && v.replace(/\D/g, "").length < 10){ setErr(box, "Enter a valid phone number"); return false; }
    setErr(box, ""); return true;
  }
  function validatePhotos(){
    setErr(photoBox, ""); return true;
  }
  function validateStep(i){
    var ok = true, first = null;
    [].forEach.call(pages[i].querySelectorAll("input[name],textarea[name],select[name]"), function(el){
      if (!validateField(el)){ ok = false; first = first || el; }
    });
    if (i === 0 && !validatePhotos()){ ok = false; first = first || drop; }
    if (first){ first.focus(); first.scrollIntoView({behavior: "smooth", block: "center"}); }
    return ok;
  }
  function stepOk(i){
    var ok = true;
    [].forEach.call(pages[i].querySelectorAll("input[name],textarea[name],select[name]"), function(el){ if (!validateField(el)) ok = false; });
    if (i === 0 && !validatePhotos()) ok = false;
    return ok;
  }
  function show(i){
    step = i;
    pages.forEach(function(p, n){ p.hidden = n !== i; });
    [].forEach.call(root.querySelectorAll("[data-goto]"), function(b){ b.classList.toggle("on", Number(b.getAttribute("data-goto")) === i); });
    root.scrollIntoView({behavior: "smooth", block: "start"});
  }
  root.addEventListener("click", function(ev){
    var t = ev.target;
    var g = t.closest("[data-goto]");
    if (g){ if (!form.hidden) show(Number(g.getAttribute("data-goto"))); }
    else if (t.closest("[data-next]")){ show(Math.min(step + 1, pages.length - 1)); }
    else if (t.closest("[data-back]")){ show(Math.max(step - 1, 0)); }
    else if (t.closest("[data-print]")){ doPrint(); }
    else if (t.closest("[data-pdf]")){ doPdf(t.closest("[data-pdf]")); }
  });
  root.addEventListener("input", function(ev){ if (ev.target.closest(".f.bad") && ev.target.name) validateField(ev.target); });
  root.addEventListener("change", function(ev){ if (ev.target.closest(".f.bad") && ev.target.name) validateField(ev.target); });

  function addFiles(list){
    [].forEach.call(list, function(f){
      if (!(OK_EXT.test(f.name) || OK_TYPE.test(f.type))) return;
      if (files.some(function(x){ return x.name === f.name && x.size === f.size; })) return;
      files.push(f);
    });
    render(); if (photoBox.classList.contains("bad")) validatePhotos();
  }
  function render(){
    thumbs.innerHTML = "";
    files.forEach(function(f, i){
      var d = document.createElement("div"); d.className = "th";
      var im = document.createElement("div"); im.className = "im";
      if (/^image\/(jpeg|png)$/i.test(f.type)){ im.style.backgroundImage = "url(" + URL.createObjectURL(f) + ")"; } else { im.textContent = (f.name.split(".").pop() || "").toUpperCase(); }
      var nm = document.createElement("div"); nm.className = "nm"; nm.textContent = f.name; nm.title = f.name;
      var x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Remove " + f.name); x.textContent = "×";
      x.addEventListener("click", function(e){ e.stopPropagation(); files.splice(i, 1); render(); });
      d.appendChild(im); d.appendChild(nm); d.appendChild(x); thumbs.appendChild(d);
    });
  }
  drop.addEventListener("click", function(){ picker.click(); });
  drop.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); picker.click(); } });
  picker.addEventListener("change", function(){ addFiles(picker.files); picker.value = ""; });
  ["dragenter", "dragover"].forEach(function(n){ drop.addEventListener(n, function(e){ e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function(n){ drop.addEventListener(n, function(e){ e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function(e){ if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });

  function shrink(f){
    return new Promise(function(resolve){
      if (f.size <= MAX_BYTES || !/^image\/(jpeg|png)$/i.test(f.type)) return resolve(f);
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function(){
        var s = Math.min(1, MAX_DIM / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function(b){ URL.revokeObjectURL(url); resolve(b ? new File([b], f.name.replace(/\.(png|jpe?g)$/i, "") + ".jpg", {type: "image/jpeg"}) : f); }, "image/jpeg", 0.88);
      };
      img.onerror = function(){ URL.revokeObjectURL(url); resolve(f); };
      img.src = url;
    });
  }



  /* ---------- Business Hours (v5) ---------- */
  var BH_DAYS = [["sunday","Sunday"],["monday","Monday"],["tuesday","Tuesday"],["wednesday","Wednesday"],["thursday","Thursday"],["friday","Friday"],["saturday","Saturday"]];
  var BH_COLS = ["open","open_time","close_time","ah"];
  function bhVal(day, col){ var el = form.querySelector('[name="bh_' + day + '_' + col + '"]'); return el ? (el.value || "").trim() : ""; }
  function bhTime(t){
    var m = /^(\d{1,2}):(\d{2})/.exec(t || ""); if (!m) return "";
    var h = Number(m[1]), ap = h >= 12 ? "PM" : "AM"; h = h % 12; if (h === 0) h = 12;
    return h + ":" + m[2] + " " + ap;
  }
  function bhTime24(t){
    var m = /^(\d{1,2}):(\d{2})\s*([AP])\.?M\.?$/i.exec((t || "").trim()); if (!m) return "";
    var h = Number(m[1]) % 12; if (m[3].toUpperCase() === "P") h += 12;
    return (h < 10 ? "0" : "") + h + ":" + m[2];
  }
  function bhRows(){
    return BH_DAYS.map(function(d){
      var o = bhVal(d[0], "open").toUpperCase();
      return {key: d[0], day: d[1], open: o === "Y" ? "Y" : (o === "N" ? "N" : ""), open_time: bhVal(d[0], "open_time"), close_time: bhVal(d[0], "close_time"), ah: bhVal(d[0], "ah")};
    });
  }
  function bhLine(r){
    var parts = [], t = "";
    if (r.open === "N") parts.push("Closed");
    else {
      if (r.open === "Y") parts.push("Open");
      if (r.open_time && r.close_time) t = bhTime(r.open_time) + "-" + bhTime(r.close_time);
      else if (r.open_time) t = "from " + bhTime(r.open_time);
      else if (r.close_time) t = "until " + bhTime(r.close_time);
      if (t) parts.push(t);
    }
    var line = r.day + ": " + (parts.join(" ") || "(blank)");
    if (r.ah) line += "; A.H.: " + r.ah;
    return line;
  }
  function bhSummary(rows){
    if (!rows.some(function(r){ return r.open || r.open_time || r.close_time || r.ah; })) return "";
    return rows.map(bhLine).join("\n");
  }
  function bhParse(text){
    var out = {};
    String(text || "").split(/\r?\n/).forEach(function(line){
      var m = /^\s*(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s*:\s*(.*)$/i.exec(line); if (!m) return;
      var key = m[1].toLowerCase(), rest = m[2].trim(), r = {open: "", open_time: "", close_time: "", ah: ""}, i = rest.indexOf("A.H.:");
      if (i >= 0){ r.ah = rest.slice(i + 5).trim(); rest = rest.slice(0, i).replace(/;\s*$/, "").trim(); }
      if (/^closed\b/i.test(rest)){ r.open = "N"; }
      else {
        if (/^open\b/i.test(rest)){ r.open = "Y"; rest = rest.replace(/^open\b/i, "").trim(); }
        var T = "(\\d{1,2}:\\d{2}\\s*[AP]\\.?M\\.?)", mm;
        if ((mm = new RegExp("^" + T + "\\s*[-\u2013]\\s*" + T + "$", "i").exec(rest))){ r.open_time = bhTime24(mm[1]); r.close_time = bhTime24(mm[2]); }
        else if ((mm = new RegExp("^from\\s+" + T + "$", "i").exec(rest))){ r.open_time = bhTime24(mm[1]); }
        else if ((mm = new RegExp("^until\\s+" + T + "$", "i").exec(rest))){ r.close_time = bhTime24(mm[1]); }
      }
      out[key] = r;
    });
    return out;
  }
  function bhApply(parsed){
    BH_DAYS.forEach(function(d){
      var r = parsed[d[0]]; if (!r) return;
      BH_COLS.forEach(function(c){ var el = form.querySelector('[name="bh_' + d[0] + '_' + c + '"]'); if (el) el.value = r[c] || ""; });
    });
  }

  /* ---------- PDF / Print ---------- */
  var JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", jsLoad = null;
  function loadJsPdf(){
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    if (!jsLoad) jsLoad = new Promise(function(res, rej){ var sc = document.createElement("script"); sc.src = JSPDF_URL; sc.onload = function(){ res(window.jspdf.jsPDF); }; sc.onerror = function(){ jsLoad = null; rej(new Error("jspdf")); }; document.head.appendChild(sc); });
    return jsLoad;
  }
  setTimeout(function(){ loadJsPdf().catch(function(){}); }, 800);
  function clean(t){ return String(t == null ? "" : t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/\u00A0/g, " ").replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF\u2122]/g, "?"); }
  function collect(){
    var secs = pages.map(function(p){
      var rows = [];
      [].forEach.call(p.querySelectorAll(".f"), function(f){
        var lb = f.querySelector(".lb"); if (!lb) return;
        if (f.hasAttribute("data-bh")){ var br = bhRows(); rows.push(["Business Hours", bhSummary(br), "bh", br]); return; }
        var label = lb.textContent.replace(/\s*\*\s*$/, "").trim();
        var el = f.querySelector("input[name],textarea[name],select[name]");
        if (el){ rows.push([label, (el.value || "").trim()]); }
      });
      return {title: p.querySelector("h1").textContent, rows: rows};
    });
    var names = files.map(function(f){ return f.name; });
    return {secs: secs, names: names, existing: existing, business: ((form.querySelector('[name="business_name"]') || {}).value || "").trim()};
  }
  function thumbsData(){
    return Promise.all(files.map(function(f){
      return new Promise(function(res){
        if (!/^image\/(jpeg|png)$/i.test(f.type)) return res(null);
        var img = new Image(), url = URL.createObjectURL(f);
        img.onload = function(){
          var s = Math.min(1, 280 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          res({url: c.toDataURL("image/jpeg", 0.72), w: c.width, h: c.height});
        };
        img.onerror = function(){ URL.revokeObjectURL(url); res(null); };
        img.src = url;
      });
    }));
  }
  function fileSafe(t){ return (clean(t).replace(/[^A-Za-z0-9 _-]+/g, " ").replace(/\s+/g, " ").trim() || "Client").slice(0, 60); }
  function buildPdf(){
    var d = collect();
    return Promise.all([loadJsPdf(), thumbsData()]).then(function(r){
      var J = r[0], th = r[1], doc = new J({unit: "pt", format: "letter"}), W = 612, H = 792, M = 48, y = M, CW = W - 2 * M;
      function need(h){ if (y + h > H - M){ doc.addPage(); y = M; } }
      function para(text, size, bold, color, gap){
        doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(color[0], color[1], color[2]);
        var lines = doc.splitTextToSize(clean(text) || "(blank)", CW), lh = size * 1.3;
        lines.forEach(function(l){ need(lh); doc.text(l, M, y + size); y += lh; });
        y += gap || 0;
      }
      function bhTable(rows){
        var cols = [["Day", 72], ["Open (Y/N)", 56], ["Open Time", 66], ["Close Time", 66], ["A.H. Contact (Name, email and mobile)", CW - 260]];
        var size = 9, lh = 11.5, pad = 4;
        function drawRow(cells, bold, head){
          doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size);
          var lines = cells.map(function(c, i){ return doc.splitTextToSize(clean(c) || "", cols[i][1] - 2 * pad); });
          var n = Math.max.apply(null, lines.map(function(l){ return l.length; }).concat([1]));
          var rh = n * lh + 2 * pad;
          need(rh);
          var x = M;
          cols.forEach(function(c, i){
            if (head){ doc.setFillColor(240, 237, 232); doc.rect(x, y, c[1], rh, "F"); }
            doc.setDrawColor(200, 195, 188); doc.setLineWidth(0.5); doc.rect(x, y, c[1], rh, "S");
            doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(26, 26, 24);
            lines[i].forEach(function(l, k){ doc.text(l, x + pad, y + pad + size + k * lh - 1); });
            x += c[1];
          });
          y += rh;
        }
        drawRow(cols.map(function(c){ return c[0]; }), true, true);
        rows.forEach(function(r){ drawRow([r.day, r.open, bhTime(r.open_time), bhTime(r.close_time), r.ah], false, false); });
      }
      doc.setFillColor(255, 138, 61); doc.rect(M, y, 47, 6, "F"); y += 20;
      para("ShiFt | Pay-Per-Show Client Onboarding", 11, true, [75, 75, 72], 4);
      para(d.business || "Client onboarding form", 22, true, [26, 26, 24], 2);
      para("Generated " + new Date().toLocaleString(), 9, false, [120, 116, 110], 8);
      d.secs.forEach(function(s, si){
        need(40); y += 6; doc.setDrawColor(200, 195, 188); doc.line(M, y, W - M, y); y += 4;
        para("Step " + (si + 1) + ": " + s.title, 14, true, [179, 90, 19], 6);
        s.rows.forEach(function(row){
          if (row[2] === "bh"){ para(row[0], 10, true, [26, 26, 24], 3); bhTable(row[3]); y += 8; return; }
          para(row[0], 10, true, [26, 26, 24], 1); para(row[1] || "(blank)", 11, false, row[1] ? [26, 26, 24] : [150, 146, 140], 8);
        });
        if (si === 2){
          para("Job photos", 10, true, [26, 26, 24], 1);
          para(d.names.length + " new photo" + (d.names.length === 1 ? "" : "s") + (d.existing ? " plus " + d.existing + " uploaded earlier (saved in the client's Drive folder)" : "") + ".", 11, false, [26, 26, 24], 4);
          var x = M, rowH = 0;
          d.names.forEach(function(n, i){
            var t = th[i], w = 100, h = t ? Math.round(100 * t.h / t.w) : 20; if (h > 90) h = 90;
            if (x + w > W - M){ x = M; y += rowH + 6; rowH = 0; }
            need(h + 26); if (y === M && x !== M){ x = M; }
            if (t){ try { doc.addImage(t.url, "JPEG", x, y, w, h); } catch (e) {} }
            doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(75, 75, 72);
            doc.text(doc.splitTextToSize(clean(n), w).slice(0, 2), x, y + h + 9);
            x += w + 10; rowH = Math.max(rowH, h + 22);
          });
          y += rowH + 8;
        }
      });
      var pn = doc.getNumberOfPages();
      for (var p = 1; p <= pn; p++){ doc.setPage(p); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(120, 116, 110); doc.text("ShiFt Pay-Per-Show Client Onboarding - page " + p + " of " + pn, M, H - 24); }
      return {doc: doc, name: "Onboarding Form - " + fileSafe(d.business) + ".pdf"};
    });
  }
  function esc(t){ return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function doPrint(){
    var d = collect(), pv = root.querySelector("[data-pv]");
    thumbsData().then(function(th){
      var h = "<h2>ShiFt | Pay-Per-Show Client Onboarding</h2><div>" + esc(d.business) + "</div>";
      d.secs.forEach(function(s, si){
        h += "<h3>Step " + (si + 1) + ": " + esc(s.title) + "</h3>";
        s.rows.forEach(function(r){
          if (r[2] === "bh"){
            h += '<div class="q">Business Hours</div><table class="bhp"><thead><tr><th>Day</th><th>Open (Y/N)</th><th>Open Time</th><th>Close Time</th><th>A.H. Contact (Name, email and mobile)</th></tr></thead><tbody>';
            r[3].forEach(function(b){ h += "<tr><td>" + esc(b.day) + "</td><td>" + esc(b.open) + "</td><td>" + esc(bhTime(b.open_time)) + "</td><td>" + esc(bhTime(b.close_time)) + '</td><td>' + esc(b.ah) + "</td></tr>"; });
            h += "</tbody></table>"; return;
          }
          h += '<div class="q">' + esc(r[0]) + '</div><div class="a">' + esc(r[1] || "(blank)") + "</div>";
        });
        if (si === 2){
          h += '<div class="q">Job photos</div><div class="a">' + d.names.length + " new photo(s)" + (d.existing ? " plus " + d.existing + " uploaded earlier" : "") + "</div>";
          d.names.forEach(function(n, i){ h += '<span class="pt">' + (th[i] ? '<img src="' + th[i].url + '" alt="">' : "") + esc(n) + "</span>"; });
        }
      });
      pv.innerHTML = h;
      setTimeout(function(){ window.print(); }, 150);
    });
  }
  function doPdf(btn){
    var label = btn.textContent; btn.disabled = true; btn.textContent = "Building PDF…";
    buildPdf().then(function(r){ r.doc.save(r.name); }).catch(function(){ alert("Could not build the PDF. Please try Print instead."); }).then(function(){ btn.disabled = false; btn.textContent = label; });
  }

  if (EC && ET){
    fetch(PREFILL + "?c=" + encodeURIComponent(EC) + "&t=" + encodeURIComponent(ET)).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if (!d || !d.answers) return;
      Object.keys(d.answers).forEach(function(k){ if (k === "business_hours") return; var el = form.querySelector('[name="' + k + '"]'); if (el) el.value = d.answers[k]; });
      if (d.answers.business_hours) bhApply(bhParse(d.answers.business_hours));
      if (d.locked) lockForm(false);
      existing = Number(d.existing_photos) || 0;
      if (existing > 0){ var n = photoBox.querySelector("[data-existing]"); n.textContent = "You already uploaded " + existing + " photo" + (existing === 1 ? "" : "s") + ". Add more if you like."; n.hidden = false; }
    }).catch(function(){});
  }

  var completeBtn = form.querySelector("[data-complete]"), lockBar = root.querySelector("[data-lock]");
  if (STAFF) completeBtn.hidden = false;
  function showMsg(text, ok){ var m = form.querySelector("[data-msg]"); m.textContent = text; m.classList.toggle("ok", !!ok); m.hidden = !text; }
  function checkAll(){
    var badTabs = [], firstBad = -1;
    for (var i = 0; i < pages.length; i++){ if (!stepOk(i)){ badTabs.push(i); if (firstBad < 0) firstBad = i; } }
    [].forEach.call(root.querySelectorAll("[data-goto]"), function(b){ b.classList.toggle("bad", badTabs.indexOf(Number(b.getAttribute("data-goto"))) >= 0); });
    if (firstBad >= 0){ show(firstBad); validateStep(firstBad); showMsg("Please fix the highlighted items on step " + (firstBad + 1) + ". Steps with problems are marked in orange."); return false; }
    showMsg("");
    return true;
  }
  function lockForm(justNow){
    locked = true; root.classList.add("locked");
    [].forEach.call(form.querySelectorAll("input,textarea,select"), function(el){ el.disabled = true; });
    form.querySelector("[data-submit]").hidden = true; completeBtn.hidden = true;
    lockBar.textContent = STAFF ? (justNow ? "Marked complete and locked. The PDF and photos link were sent to Simon." : "This onboarding form is marked complete and locked.") : "This onboarding form is complete and locked. Contact ShiFt if something needs to change.";
    lockBar.hidden = false;
    if (justNow) root.scrollIntoView({behavior: "smooth", block: "start"});
  }
  function save(){
    var fd = new FormData();
    [].forEach.call(form.querySelectorAll("input[name],textarea[name],select[name]"), function(el){ fd.append(el.name, (el.value || "").trim()); });
    fd.append("business_hours", bhSummary(bhRows()));
    fd.append("page_url", location.href.split("?")[0]);
    if (EC && ET){ fd.append("c", EC); fd.append("t", ET); }
    fd.append("submitted_at", new Date().toISOString());
    var pdfP = buildPdf().then(function(r){ return {blob: r.doc.output("blob"), name: r.name}; }).catch(function(){ return null; });
    return Promise.all([Promise.all(files.map(shrink)), pdfP]).then(function(rr){
      var list = rr[0], pdfR = rr[1];
      list.forEach(function(f, n){ fd.append("photo_" + (n + 1), f, f.name); });
      if (pdfR) fd.append("pdf", pdfR.blob, pdfR.name);
      fd.append("photo_count", String(list.length));
      return fetch(ENDPOINT, {method: "POST", body: fd});
    }).then(function(r){
      if (r.ok) return true;
      return r.json().catch(function(){ return {}; }).then(function(j){ var e = new Error("HTTP " + r.status); e.locked = !!(j && j.errors && j.errors.indexOf("locked") >= 0); throw e; });
    });
  }
  function afterSaveError(e){
    if (e && e.locked){ lockForm(false); showMsg(""); return; }
    showMsg("Something went wrong. Please try again.");
  }

  form.addEventListener("submit", function(ev){
    ev.preventDefault();
    if (locked || !checkAll()) return;
    var btn = form.querySelector("[data-submit]");
    btn.disabled = true; completeBtn.disabled = true; var label = btn.textContent; btn.textContent = "Sending…";
    save().then(function(){
      btn.disabled = false; completeBtn.disabled = false; btn.textContent = label;
      if (STAFF){ files = []; render(); showMsg("Saved. Keep editing, or press Mark complete when it is final.", true); return; }
      form.hidden = true; done.hidden = false; var tabs = root.querySelector("[data-tabs]"); if (tabs) tabs.hidden = true; root.scrollIntoView({behavior: "smooth", block: "start"});
    }).catch(function(e){
      btn.disabled = false; completeBtn.disabled = false; btn.textContent = label; afterSaveError(e);
    });
  });

  var armT = 0;
  completeBtn.addEventListener("click", function(){
    if (locked || !STAFF) return;
    if (!completeBtn.classList.contains("arm")){
      if (!checkAll()) return;
      completeBtn.classList.add("arm"); completeBtn.textContent = "Click again: lock and send to Simon";
      clearTimeout(armT); armT = setTimeout(function(){ completeBtn.classList.remove("arm"); completeBtn.textContent = "Mark complete"; }, 6000);
      return;
    }
    clearTimeout(armT); completeBtn.classList.remove("arm");
    var send = form.querySelector("[data-submit]");
    send.disabled = true; completeBtn.disabled = true; completeBtn.textContent = "Saving…"; showMsg("");
    save().then(function(){
      completeBtn.textContent = "Sending to Simon…";
      var fd = new FormData(); fd.append("c", EC); fd.append("t", ET); fd.append("s", SK);
      return fetch(COMPLETE, {method: "POST", body: fd}).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return {ok: r.ok && j && j.ok, error: (j && j.error) || ("HTTP " + r.status)}; }); });
    }).then(function(res){
      if (res.ok || res.error === "already_complete"){ files = []; render(); lockForm(true); return; }
      send.disabled = false; completeBtn.disabled = false; completeBtn.textContent = "Mark complete";
      showMsg(res.error === "not_staff" ? "This link can't mark the form complete. Use the ShiFt staff link." : res.error === "no_pdf" ? "The answers saved, but no PDF was found. Press Mark complete again." : "Saved, but it could not be marked complete (" + res.error + "). Please try again.");
    }).catch(function(e){
      send.disabled = false; completeBtn.disabled = false; completeBtn.textContent = "Mark complete"; afterSaveError(e);
    });
  });
})();

})();
