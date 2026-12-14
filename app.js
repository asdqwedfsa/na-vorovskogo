"use strict";
const services = [
  ["Шиномонтаж", "tyres", "Сезонная смена шин или замена одного колеса. Для расчёта стоимости укажите размер шин и количество колёс."],
  ["Замена масла", "maintenance", "Заменим моторное масло. Укажите модель автомобиля и двигатель, чтобы уточнить у мастера, какие расходники понадобятся и сколько они стоят.", "1 000 ₽"],
  ["Автомойка", "care", "Ручная мойка кузова и колёс или комплексная мойка с уборкой салона. Напишите, какой вариант вам нужен."],
  ["Балансировка", "tyres", "Проверим баланс колёс и установим балансировочные грузики. Для расчёта цены укажите диаметр дисков и количество колёс."],
  ["Ремонт прокола", "tyres", "Проверим, где шина теряет воздух, и оценим, можно ли устранить повреждение. Опишите, что произошло, в комментарии к записи."],
  ["Химчистка салона", "care", "Чистка обивки сидений и других поверхностей салона. Уточните, нужна ли обработка всего салона или отдельных участков."]
];
const $ = s => document.querySelector(s);
const form = $("#request");
const fields = form.elements;
const wa = message => "https://wa.me/79867246955?text=" + encodeURIComponent(message);
function photo(node, i) {
  node.style.setProperty("--x", ["0.5%", "50%", "99.5%"][i % 3]);
  node.style.setProperty("--y", i < 3 ? "1%" : "99%");
}
function openDialog(id) {
  const box = $(id);
  box.showModal();
  box.scrollTop = 0;
}
document.querySelectorAll("dialog").forEach(box => {
  box.querySelector(".close").onclick = () => box.close();
  box.addEventListener("click", e => {
    const {left,right,top,bottom}=box.getBoundingClientRect();
    if(e.target === box && (e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom)) box.close();
  });
});
const menu = $("#menu");
function toggleMenu(open) {
  menu.classList.toggle("show",open);
  $(".menuBtn").setAttribute("aria-expanded",String(open));
}
$(".menuBtn").onclick = () => toggleMenu(!menu.classList.contains("show"));
document.addEventListener("click", e => { if (!e.target.closest(".menuBtn")) toggleMenu(false); });
document.addEventListener("keydown", e => { if(e.key==="Escape") toggleMenu(false); });
document.querySelectorAll("[data-map]").forEach(b=>b.onclick=()=>openDialog("#route"));
$(".copy").onclick = async function(){
  const address="Казань, ул. Воровского, 15Б";
  try{
    await navigator.clipboard.writeText(address);
    this.textContent="Адрес скопирован";
    setTimeout(()=>this.textContent="Скопировать адрес",2300);
  }catch{ window.prompt("Скопируйте адрес",address); }
};
const localDay = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function book(index) {
  if ($("#detail").open) $("#detail").close();
  if (Number.isInteger(index)) fields.service.value=services[index][0];
  fields.day.min=localDay();
  if (fields.day.value<fields.day.min) {
    fields.day.value=fields.day.min;
    fields.hour.value="";
  }
  fields.hour.setCustomValidity("");
  openDialog("#book");
}
document.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>book());
services.forEach(([name,group,text,price],index)=>{
  fields.service.add(new Option(name,name));
  const card=document.createElement("button");
  card.className="card";
  card.dataset.group=group;
  card.setAttribute("aria-haspopup","dialog");
  card.innerHTML='<span class="photo"></span><b>'+name+(price?'<small>'+price+'</small>':'')+'</b><span aria-hidden="true" class="plus"></span>';
  photo(card.firstChild,index);
  card.onclick=()=>{
    photo($("#detail .photo"),index);
    $("#detailTitle").textContent=name;
    $("#description").textContent=text;
    $("#price").textContent=price||"";
    $("#ask").href=wa("Здравствуйте! Подскажите, пожалуйста, стоимость услуги «"+name+"».");
    $("#serviceBook").onclick=()=>book(index);
    openDialog("#detail");
  };
  $("#catalog").append(card);
});
document.querySelectorAll("[data-filter]").forEach(filter=>filter.onclick=()=>{
  const group=filter.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach(f=>f.setAttribute("aria-pressed",String(f===filter)));
  document.querySelectorAll(".card").forEach(c=>c.hidden=group!=="all" && c.dataset.group!==group);
});
form.oninput=()=>fields.hour.setCustomValidity("");
form.onsubmit=e=>{
  e.preventDefault();
  const values=Object.fromEntries(new FormData(form));
  if(Date.parse(values.day+"T"+values.hour+"+03:00")<=Date.now()){
    fields.hour.setCustomValidity("Выберите будущее время по Казани.");
    fields.hour.reportValidity();
    return;
  }
  const message=["Здравствуйте! Хочу записаться на услугу «"+values.service+"».",
    "Желаемое время: "+values.day.split("-").reverse().join(".")+" в "+values.hour+" (Казань).",
    values.car.trim() && "Автомобиль: "+values.car.trim(),values.note.trim(),"Подтвердите, пожалуйста, время и стоимость."].filter(Boolean).join("\n");
  window.open(wa(message),"_blank","noopener,noreferrer");
};
