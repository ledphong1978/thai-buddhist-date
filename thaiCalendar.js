/* Thai Calendar Mini ©2026 Ledphong  [2026-01-06] */
function thaiCalendar(selector){

  // ============ ใส่ Style ผ่าน JS ============
  const style = `
  .form-control { max-width:260px }

  .picker-panel{
    background:white;
    border:1px solid #e5e7eb;
    border-radius:12px;
    box-shadow:0 10px 30px rgba(0,0,0,.08);
    margin-top:6px;
    width:260px;
    z-index:99;
    position:absolute;
    overflow:hidden;
  }

  .toggle-select-btn{
    width:100%;
    border:0;
    background:#eef2f6;
    padding:6px 10px;
    font-size:14px;
    font-weight:600;
    border-bottom:1px solid #e5e7eb;
  }

  .picker-select-row{
    background:#f9fafb;
    border-bottom:1px solid #e5e7eb;
    max-height:0;
    opacity:0;
    transition:all .25s ease;
    padding:0;
  }

  .picker-panel.show-selects .picker-select-row{
    max-height:110px;
    opacity:1;
  }

  .table-sm th,
  .table-sm td{
    text-align:center;
    vertical-align:middle;
  }

  .blink {
    animation: blink .15s linear 3;
    background:#ffe0e0;
  }

  @keyframes blink {
    0%,100%{ background:#ffe0e0 }
    50%{ background:#ffffff }
  }
  `;

  if(!document.getElementById("thaiCalStyle")){
    const tag = document.createElement("style");
    tag.id = "thaiCalStyle";
    tag.innerHTML = style;
    document.head.appendChild(tag);
  }

  const input  = $(selector);
  const months = [
    "มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน",
    "กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"
  ];

  let ran = "cal"+Math.floor(Math.random()*100000);
  input.attr("data-picker",ran).addClass(ran);

  let lastGood = "";

  // ===========================
  // MASK + ล็อควัน + ล็อคเดือน
  // ===========================
  input.on("input", function(){

    let t = $(this);
    let v = t.val().replace(/\D/g,"");

    if(v.length > 8) v = v.slice(0,8);

    let d = v.slice(0,2);
    let m = v.slice(2,4);
    let y = v.slice(4);

    if(d && parseInt(d,10) > 31){
      t.val(lastGood);
      t.addClass("blink");
      setTimeout(()=>t.removeClass("blink"),300);
      return;
    }

    if(m && parseInt(m,10) > 12){
      t.val(lastGood);
      t.addClass("blink");
      setTimeout(()=>t.removeClass("blink"),300);
      return;
    }

    let out = "";
    if(v.length <= 2){
      out = d;
    }else if(v.length <= 4){
      out = d + "/" + m;
    }else{
      out = d + "/" + m + "/" + y;
    }

    t.val(out);
    lastGood = out;
  });

  // ห้ามพิมพ์ /
  input.on("keydown", function(e){
    if(e.key === "/") e.preventDefault();
  });

  function validateInput(){
    let v = input.val().trim();
    if(!v) return true;

    let m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if(!m) return true;

    let d  = parseInt(m[1],10);
    let mo = parseInt(m[2],10);
    let y  = parseInt(m[3],10) - 543;

    let dt = new Date(y, mo-1, d);

    let ok =
      dt.getFullYear() === y &&
      dt.getMonth()+1 === mo &&
      dt.getDate() === d;

    return ok;
  }

  function render(month,year,highlight){
    let html = "";
    let d1   = new Date(year,month-1,1);

    html += `
      <table class="table table-sm mb-2">
        <thead>
          <tr class="table-active">
            <th>อา</th><th>จ</th><th>อ</th><th>พ</th>
            <th>พฤ</th><th>ศ</th><th>ส</th>
          </tr>
        </thead>
        <tbody><tr>
    `;

    for(let i=0;i<d1.getDay();i++) html += "<td></td>";

    while(d1.getMonth()+1 === month){
      let day = d1.getDate();
      let cls = (day===highlight)
        ? " class='bg-primary text-white rounded-2 fw-bold'"
        : "";

      html += `<td style="cursor:pointer"${cls}>${day}</td>`;

      if(d1.getDay() === 6) html += "</tr><tr>";
      d1.setDate(d1.getDate()+1);
    }

    html += `
        </tr></tbody>
      </table>
      <button class="btn btn-sm btn-outline-secondary clear_cal_btn">
        ล้างวันที่
      </button>
    `;

    return html;
  }

  function updateTitle(panel){
    let m = parseInt(panel.find(".month_select").val());
    let y = parseInt(panel.find(".year_select").val()) + 543;
    panel.find(".toggle-select-btn").text(months[m-1]+" "+y);
  }

  function rebuild(panel,forceToday=false){

    let m = parseInt(panel.find(".month_select").val());
    let y = parseInt(panel.find(".year_select").val());
    let highlight = null;

    if(forceToday){
      const n = new Date();
      m = n.getMonth()+1;
      y = n.getFullYear();
      highlight = n.getDate();

      panel.find(".month_select").val((m<10?"0":"")+m);
      panel.find(".year_select").val(y);
    } else {
      let txt = input.val().trim();
      if(txt){
        let p = txt.split("/");
        let d  = parseInt(p[0],10);
        let mo = parseInt(p[1],10);
        let yy = parseInt(p[2],10)-543;
        if(m===mo && y===yy) highlight = d;
      }
    }

    panel.find(".calendar-zone").html(render(m,y,highlight));
    bind(panel);
    updateTitle(panel);
  }

  function bind(panel){

    panel.find("td")
      .off("click")
      .on("click",function(){
        let d = $(this).text();
        if(!d) return;

        let m = panel.find(".month_select").val();
        let y = parseInt(panel.find(".year_select").val()) + 543;

        let dd = (parseInt(d)<10 ? "0" : "") + parseInt(d);

        input.val(`${dd}/${m}/${y}`);
        rebuild(panel);
      });

    panel.find(".clear_cal_btn")
      .off("click")
      .on("click",()=>{
        input.val("");
        rebuild(panel,true);
      });
  }

  input.on("click",function(){

    let panel = $("."+ran+"_panel");

    if(!panel.length){

      let nNow = new Date();
      let cal = $(`<div class="${ran}_panel picker-panel"></div>`);
      let toggle = $(`<button class="toggle-select-btn">เลือกเดือน / พ.ศ.</button>`);

      cal.append(toggle);

      let row = $(`
        <div class="picker-select-row">
          <div class="row g-2">
            <div class="col">
              <select class="form-control month_select" size="4"></select>
            </div>
            <div class="col">
              <select class="form-control year_select" size="4"></select>
            </div>
          </div>
        </div>
      `);

      cal.append(row);
      cal.append(`<div class="calendar-zone"></div>`);

      months.forEach((name,i)=>{
        let v = (i+1<10 ? "0"+(i+1) : (i+1));
        row.find(".month_select").append(`<option value="${v}">${name}</option>`);
      });

      let year_now = nNow.getFullYear();
      for(let y=year_now-120; y<=year_now+10; y++){
        row.find(".year_select").append(`<option value="${y}">${y+543}</option>`);
      }

      let txt=input.val().trim(),m,y,h;

      if(txt){
        let p = txt.split("/");
        h = parseInt(p[0],10);
        m = parseInt(p[1],10);
        y = parseInt(p[2],10)-543;
      }else{
        h = nNow.getDate();
        m = nNow.getMonth()+1;
        y = nNow.getFullYear();
      }

      row.find(".month_select").val((m<10?"0":"")+m);
      row.find(".year_select").val(y);

      cal.find(".calendar-zone").html(render(m,y,h));

      input.after(cal);

      toggle.on("click",()=>cal.toggleClass("show-selects"));
      row.find(".month_select").on("change",()=>rebuild(cal));
      row.find(".year_select").on("change",()=>rebuild(cal));

      updateTitle(cal);
      bind(cal);
      return;
    }

    panel.toggleClass("show-selects");
  });

  // ปิดเมื่อคลิกนอก
  $(document).on("mousedown",function(e){
    const panel = $("."+ran+"_panel")[0];
    if(!panel) return;
    if(panel.contains(e.target) || input[0].contains(e.target)) return;
    $("."+ran+"_panel").remove();
  });

  // ===========================
  // กด Enter = ไฮไลต์วันที่
  // ===========================
  input.on("keydown", function(e){
    if(e.key !== "Enter") return;

    let panel = $("."+ran+"_panel");

    // ยังไม่เปิด → เปิดก่อน
    if(!panel.length){
      input.trigger("click");
      panel = $("."+ran+"_panel");
    }

    let txt = input.val().trim();

    // กรณีมีค่าและรูปแบบถูกต้อง
    if(txt){
      let m = txt.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if(m){
        let d  = parseInt(m[1],10);
        let mo = parseInt(m[2],10);
        let y  = parseInt(m[3],10) - 543;

        panel.find(".month_select").val((mo<10?"0":"")+mo);
        panel.find(".year_select").val(y);

        panel.find(".calendar-zone").html(render(mo,y,d));
        bind(panel);
        updateTitle(panel);
        return;
      }
    }

    // textbox ว่าง หรือไม่ถูกต้อง → วันนี้
    const n = new Date();
    const mo = n.getMonth()+1;
    const y  = n.getFullYear();
    const d  = n.getDate();

    panel.find(".month_select").val((mo<10?"0":"")+mo);
    panel.find(".year_select").val(y);

    panel.find(".calendar-zone").html(render(mo,y,d));
    bind(panel);
    updateTitle(panel);
  });

  input.on("blur",validateInput);
}
