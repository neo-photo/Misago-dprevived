function thePhotoGalleryReady(fn) {
  if (document.readyState != 'loading'){
    fn();
  } else {
    document.addEventListener('DOMContentLoaded', fn);
  }
}

class thePhotoGallery {

    version = "1";
    #gMouseDownX = 0;
    #gMouseDownY = 0;
    #gMouseDownOffsetX = 0;
    #gMouseDownOffsetY = 0;
    #ovImages = {};
    #cache = {"exif":{}};
    #moveMouse = (e) => {this.divMove(e)};    
    #pluginKeys = ["init","menuitems","lightable","refresh"];
    #plugins = {};    
    #ovEls = {};      // image address -> its <img> in the page (the first one), for the header info
    #fallBackErrorSvG = '<svg viewBox="-10 -10 80 40" fill="none" xmlns="http://www.w3.org/2000/svg" ><g id="SVGRepo_iconCarrier"> <path  stroke="#ff0000" d="M0 11.25L4.75 16H11.25L16 11.25V4.75L11.25 0H4.75L0 4.75V11.25Z" fill="#fff"></path> </g><text y="9.5" x="1.5" fill="#f00"  font-size="5">Error</text></svg>';
    #fallBackError = "data:image/svg+xml;base64," +  btoa(unescape(encodeURIComponent(this.#fallBackErrorSvG)));
    #fallBackCss = "H4sIAAAAAAAAA41XS2/jNhA+x7+C2CJAvIi0tB1vXBsFeu1pz0WxB0qkJTYyKVD0I7vY/97hU6JkBUUgxx4OyXl8882o1qdmX5Pu6Td+IhXL5CU/nptmL6R++qfT7w37/McnIQX79H25RD8XCMkLU8dGXveo5pQycVj8Wixy+M6yE7MalHdtQ973yOxzy+zGj99gI4hTlWPDbgcQmP+ZO7aUzfnkj214VWtNisad3MqOay7FHinWEM0vzOytmdHaoxXGj24baYrzabSDFB0crO0OLds9wubbj4wLym57tDnMmnVVBNTNpxFdOdV1uGx8OUIFKd8qJc+CZuCIVGBqVZCnNcbPyH5g9Izz16XRJeCeADWhmdDu0qzTRGmz2BJKuagya+t621p7QvAzsJGctTSyf8+d5sf3/pwSPpkaRoKfKhuNYPv2Uie2+98noioOoVpjd1shFWUqU4Tyc7dfWWlyaF6elT046O7RS3tDEGhOnd/4eb3dPmNwebu0m3uctUpWinUdyiHkTK1Rd6n8YSEPRSPLt4ORODSM9WJ2h8k1fkDSrKvg2dXJwu9Hr8JFUMFBxYcjxNXB5CXsaNhR97+ChRHiKca7logU6M4V0JwG4BndCQrll1yQi3cU4twBlsJqGklUnLWW7j7ZkpJruA/nu5EWnGhz1shO37VtDtvhZ4AHjtAzgZ5UH/rzxCgn6KmPMXr9umtvy5DcS2+UE/UJ2mEf4BjyFX60AnOyAQEEJaetYpes0MLv97f0mQtG9ZK+LkNFAi7Dg/PN0meZC9a7xE7Go9F1/rKdL5KgvEuKBjbHQiga4sKb1hPauA0hrL7EBwTS8R/M8OHFVHMEAaCexwIfRvKhN8XU80PPfUd+YxQk0XQD+YfIfZC61Sx3WeryzzKS5wo7yrApQqGGpr4DXN/nXPcMZ5n418KjpisVYwIRQQFAsY7BZAjv0qc7cXqQf/DDOhaxgw8eOgnxFLxCufH1LyNBP/uOBpfLpjkkce01B3UaOetDHgoEEzA9qqdhHwqRxGO0zmfiIVFTrGVEm57rv04O6uEQGsRIIcBNaMLFlDzyszBd3rn85bNWRIQDPesA6Wy7w+cvRmG4bL8fpTohs56uZpRZDgorgcBWvZ7ZCQGQmmj29xOmrLKtBI3Mo7I373/cnp76ezz2bup9nkPFOOOirT5p88e6/jWHwCH/25UEW5MEYdeEDQ/Ckwl20yOGUo4GnCJBk+kLIQ8qLiBGpBm73fedI4DBX7sxZBhlV081hWyo9x7syLqaUFNIhgDMc615KIbINuvDx3PZy+5xyCWhw47sM90snTzuEO6EdzzHDkaf4FWgkHwdJNYhO6LNVkwy4SX95NX3k9C4A2VPegyUjOsyA/+m+XI9InMcEZ1IDtp8DeLBLK2kn20mQyJMKCXLCqavjI2LPa8Zofva8OIUhM5nn9jptmAwWBssWzsXh2NTHLDvWzsT4hWENjxuoEyKEgPg7+EqmWqGgTbTUMtLfVZsNHg60E0nCfC3kPQ9p0S9obsVc7cMPCDNmJiW+rwF03nRj3k5VHk2mp/cm0OtuHiDSxNA9xNQP76ZPw+i0IMthQ2qfZX7eh8Mcav81cli8QRBOjUFRC/uGZyfgBgVkE7GSz+zJru5qGHZdC8v6QXBA5wQSFyfvGjGIbz3fBNeYQxzxvDNoRIgeI3xnFSQZdnpm1oS18xTsb93gBhSmtfXufJC9sW3UpPatG/n6dTrp56E1bAfzz4YMWJQxvSMMU5tDa8i5v+RNw0bv/Nh1NfL1BXbFluiIGj3YmuyYa/6dknfYNza4j85yHy2ohAAAA==";
    #decompress = base64string => {
      const bytes = Uint8Array.from(atob(base64string), c => c.charCodeAt(0));
      const cs = new DecompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      return new Response(cs.readable).arrayBuffer().then(function (arrayBuffer) {
          return new TextDecoder().decode(arrayBuffer);
      });
    }
    
  #exifToStore =[
  "Artist",
  "ColorSpace",
  "CompositeImage",
  "DateTime",
  "OffsetTime",
  "DateTimeOriginal",
  "OffsetTimeOriginal",
  "DateTimeDigitized",
  "OffsetTimeDigitized",
  "ExposureBiasValue",      
  "ExposureProgram",
  "ExifImageWidth",
  "ExifImageHeight",
  "ExposureTime",
  "ExposureMode" ,
  "Flash",
  "FocalLength",
  "FocalLengthIn35mmFilm",
  "FNumber",
  "GainControl",
  "ISOSpeedRatings",
  "LensSpecification" ,
  "LensMake",
  "LensModel",        
  "Make",
  "Model",
  "Orientation",
  "SensingMethod",
  "SubjectDistanceRange",
  "SensitivityType",
  "WhiteBalance"];


    constructor(selector = "article.misago-markup img") {
        // config Vars
        this.selector = selector;
        this.timeout = 1500;
        this.myId = "image-ov";
        this.useExif = true;
        this.addExif = false;
        this.cylce = true;
        this.clearOnRefresh = true;
        this.addDownload = true;
        this.addPreviewDownload = true;
        this.bootstrap = ["css", "html" , "font"];
        this.absPath = "."; // must not contain host because of same orgin policy
        this.errorImage = "/img/lost.webp" ;
        this.fontUrl = '/font/MaterialIcons-Regular.woff2';
        this.css = '/css/thePhotoGallery.css';
        this.transitions = ['flip','none','fade','slide','drop'];
        this.curTransition = 'flip';
        this.clickImage =(e) =>{  e.stopPropagation();e.preventDefault();this.openImage(e.target.getAttribute("src"));return false;};
        
    }

  bootstrapCss() {
  
    let foundCss = false;
    //console.log(this.absPath +this.css);
    for (const sheet of document.styleSheets) {
      if (sheet.href != null )
      { if(sheet.ownerNode.attributes.href.value.split("?")[0] == this.absPath + this.css) foundCss = true;}
    }
    //console.log(foundCss);
    if (foundCss == false) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.addEventListener('error',  (e) =>{
         const css = document.createElement('style');
        Promise.resolve(this.#fallBackCss)
        .then(v => this.#decompress(v))
        .then(v => {css.innerHTML = v;document.head.appendChild(css);})
        .catch(e => console.log("Got a promise error when decompressing  css: " + e));         
      });
      link.href = this.absPath + this.css; 
      document.head.appendChild(link);
    }
  }

  bootstrapHtml() {
  const template ='<!DOCTYPE html><html><body><div class="head">        <div class="exifOverlay2"></div>        <div class="nav-ov">            <a href="" target="_blank" title="download preview version" style="display:none;" class="ext" ><button class="btn-default btn btn-outline btn-image-ov" ><span class="material-icon">picture_in_picture</span></button></a>            <a href="" target="_blank" title="download big version" class="download" ><button class="btn-default btn btn-outline btn-image-ov" ><span class="material-icon">file_download</span></button></a>            <button data-class="slideshow" title="run slideshow" class="btn-default btn-outline btn btn-image-ov btn-css radio-btn size"><span class="material-icon">slideshow</span></button>            <button data-class="album" title="show gallery" class="btn-default btn-outline btn btn-image-ov btn-css radio-btn size"><span class="material-icon">photo_album</span></button>            <button data-class="big" title="zoom in / out" class="btn-default btn-outline btn btn-image-ov btn-css radio-btn size"><span class="material-icon">zoom_in</span></button>            <button data-class="full" title="fullscreen mode" class="btn-default btn-outline  btn btn-image-ov btn-css"><span class="material-icon">fullscreen</span></button>            <button data-class="close" title="close popup" class="btn-default btn btn-block btn-image-ov btn-css"><span class="material-icon">close</span></button>        </div>    </div></body></html>';
  const template2='<!DOCTYPE html><html><body>    <div class="lighttable">        <div class="album hide"></div>        <div class="nav nav-prev dprev-btn" ><span class="material-icon left">keyboard_arrow_left</span><span class="hide material-icon down">keyboard_arrow_down</span></div>        <div class="nav nav-next dprev-btn" ><span class="material-icon right">keyboard_arrow_right</span><span class="hide material-icon up">keyboard_arrow_up</span></div>            <div class="backImage">            <img class="picture" draggable="false" >        </div>         <div class="bufferImage"><img class="picture" draggable="false" > <svg version="1.1" viewBox="-58 -58 116 116" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"> <!-- https://freesvg.org/1544764567 -->   <style>.shadow {font-size:12px;filter: drop-shadow(3px 3px 5px rgb(255,255,255));}</style> <text x="-20" y="5" class="shadow" fill="#000">preview</text> <g stroke-linecap="round" stroke-width="15"> <path id="a" d="m0 35 0,14"/> <use transform="rotate(210)" xlink:href="#a" stroke="#f0f0f0"/> <use transform="rotate(240)" xlink:href="#a" stroke="#ebebeb"/> <use transform="rotate(270)" xlink:href="#a" stroke="#d3d3d3"/> <use transform="rotate(300)" xlink:href="#a" stroke="#bcbcbc"/> <use transform="rotate(330)" xlink:href="#a" stroke="#a4a4a4"/> <use transform="rotate(0)" xlink:href="#a" stroke="#8d8d8d"/> <use transform="rotate(30)" xlink:href="#a" stroke="#757575"/> <use transform="rotate(60)" xlink:href="#a" stroke="#5e5e5e"/> <use transform="rotate(90)" xlink:href="#a" stroke="#464646"/> <use transform="rotate(120)" xlink:href="#a" stroke="#2f2f2f"/> <use transform="rotate(150)" xlink:href="#a" stroke="#171717"/> <use transform="rotate(180)" xlink:href="#a" stroke="#33a"/> <animateTransform attributeName="transform" begin="0s" dur="16s" type="rotate" from="0 0 0" to="360 0 0" repeatCount="indefinite" /> </g> </svg>       </div>    </div></body></html>';
    let parser = new DOMParser();
    let code = parser.parseFromString(template, 'text/html');
    let newdiv = document.createElement("div");
    newdiv.style.display = "none";
    newdiv.id = this.myId;
    newdiv.appendChild(code.body.firstElementChild);
    code = parser.parseFromString(template2, 'text/html');
    newdiv.appendChild(code.body.firstElementChild);
    document.body.insertBefore(newdiv,document.body.firstChild);
  }
  
  bootstrapFont() {
    if ((document.fonts.status == "loaded") && (!document.fonts.check("12px Material"))) {
      const font = new FontFace("Material", 'url('+ this.absPath +this.fontUrl + ')'); 
      document.fonts.add(font);
      }
    else {
      document.fonts.addEventListener("loaded", (v) => { 
      if (!document.fonts.check("12px Material")) {
        const font = new FontFace("Material", 'url('+ this.absPath +this.fontUrl + ')'); 
        document.fonts.add(font);
        }
      });
   }
  }
  
  add2nav(element, click = null , contextmenu = null) {
    document.querySelector("#" + this.myId + " div.nav-ov").append.Element(element);
    if (click != null) {
      element.addEventListener("click", click);
    }
    if (context != null) {
      element.addEventListener("contextmenu", contextmenu);
    }
  }
  
  add2lighttable(element){
      document.querySelector("#" + this.myId + " div.lightable").append.Element(element);  
  }

  setTitle(value=""){
     document.querySelector("#" + this.myId + ".exifoverlay2").innerHTML = value;
  }

  registerPlugin(name,values) {
    if (name in this.#plugins) console.warn("plugin already registrerd:",name)
    this.#plugins[name] = {};
    this.#pluginKeys.forEach((key)=>{
      if (key in values) this.#plugins[name] = values[key]
    });
  }
  
  initGallery(){
    //alert("g4");
    if (this.absPath[0] in [".","/"]) {console.error("Error wrong absPath:",this.absPath)}
    if (this.bootstrap.indexOf("html")>-1 && document.querySelector('#' + this.myId) == undefined) {this.bootstrapHtml();}
    if (this.bootstrap.indexOf("css")>-1) {this.bootstrapCss()}
    if (this.bootstrap.indexOf("font")>-1) {this.bootstrapFont()}
    
    window.addEventListener('pointerup', (e) => {this.mouseUp()}, false);
    document.querySelector('#' + this.myId +' .backImage img.picture').addEventListener('pointerdown',(e) =>{ this.mouseDown(e)}, false);
    document.querySelector('#' + this.myId +' svg').addEventListener('click', (e) => {this.preview();});
    document.querySelectorAll("#" + this.myId +" .backImage img.picture").forEach((e)=>{
        e.addEventListener('load', (e) => {this.loadedOvImage();});
        e.addEventListener('error',  (e) =>{let t = e.target;
                                            //console.log(t.src);
                                            let small = document.querySelector("#" + this.myId +" .ext").href;
                                            //console.log(t.src, small, this.absPath + this.errorImage);
                                            if ((t.src == document.querySelector("#" + this.myId +" .download").href) && (document.querySelector("#" + this.myId +" .download").href!=small) && (small !="" )) {
                                              t.src = small;
                                              document.querySelector("#" + this.myId +" .backImage").style.backgroundImage = "url('"+small+"')";
                                            }
                                            else { 
                                              if (document.querySelector("#" + this.myId +" button[data-class='slideshow']").classList.contains("active") ) {
                                               document.querySelector("#" + this.myId +" div.nav-next").click();}
                                              else if (t.getAttribute("src") != this.absPath + this.errorImage) {
                                                  //console.log(t.src, this.absPath + this.errorImage);
                                                  t.src = this.absPath + this.errorImage; //window.location.origin
                                                  t.classList.add("lost");
                                                  }
                                              else {
                                                console.log("error Image not found");
                                                t.src = this.#fallBackError;
                                                t.classList.add("lost");
                                              }
                                             }
                                              });
        });

    document.querySelectorAll("#" + this.myId +" button.btn-css").forEach(
    (e) => { e.addEventListener('click',(e) =>{this.ovNavi(e);return false;});}
    );
    document.querySelectorAll("#" + this.myId +" div.nav").forEach(
    (e) => { e.addEventListener('click',(e) =>{this.switchImage(e);return false;});}
    );
    
    // header: position and poster (.iv-info, showInfo) before the EXIF line
    let head = document.querySelector("#" + this.myId + " .head");
    if (head && !head.querySelector(".iv-info")) {
        let info = document.createElement("div");
        info.className = "iv-info";
        head.insertBefore(info, head.firstChild);
    }

    Object.values(this.#plugins).forEach((plugin) => {
      if ("init" in plugin) {plugin.init()}
      if ("menuitems" in plugin) {
        plugin.menuitems.forEach((item=>{this.menuitem(item.element,item.click,item.conetxtmenu)}))
      }
      if ("lighttable" in plugin) {
        plugin.lighttable.forEach((item=>{this.add2lighttable(item)})
      )}
    });
    this.refreshGallery();
}

  mouseUp() {
    window.removeEventListener('pointermove', this.#moveMouse, true);
    let div = document.querySelector('#' + this.myId +' .backImage img.picture');
    div.style.cursor='inherit';
}

  mouseDown(e) {
    this.#gMouseDownX = e.clientX;
    this.#gMouseDownY = e.clientY;

    let div = document.querySelector('#' + this.myId +' .backImage img.picture');
    div.style.position = 'absolute';
    div.style.cursor='all-scroll';

    //The following block gets the X offset (the difference between where it starts and where it was clicked)
    let leftPart = "";
    if(!div.style.left)
        leftPart+="0px";    //In case this was not defined as 0px explicitly.
    else
        leftPart = div.style.left;
    let leftPos = leftPart.indexOf("px");
    let leftNumString = leftPart.slice(0, leftPos); // Get the X value of the object.
    this.#gMouseDownOffsetX = this.#gMouseDownX - parseInt(leftNumString,10);

    //The following block gets the Y offset (the difference between where it starts and where it was clicked)
    let topPart = "";
    if(!div.style.top)
        topPart+="0px";     //In case this was not defined as 0px explicitly.
    else
        topPart = div.style.top;
    let topPos = topPart.indexOf("px");
    let topNumString = topPart.slice(0, topPos);    // Get the Y value of the object.
    this.#gMouseDownOffsetY = this.#gMouseDownY - parseInt(topNumString,10);

    window.addEventListener('pointermove', this.#moveMouse, true);
}

 divMove(e){
    var div = document.querySelector('#' + this.myId +' .backImage img.picture');
    let topAmount = e.clientY - this.#gMouseDownOffsetY;
    div.style.top = topAmount + 'px';
    let leftAmount = e.clientX - this.#gMouseDownOffsetX;
    div.style.left = leftAmount + 'px';
}

  preview() {
    //console.log("preview");
    document.querySelector("#" + this.myId +" .backImage").classList.add("unhide");
    document.querySelector("#" + this.myId +" .bufferImage").classList.add("dohide");
  }

  open() {
     document.querySelector("#" + this.myId).display= "block";
  }

  close() {
      let tElem = document.getElementById(this.myId);
      tElem.style.display='none';    
      document.querySelectorAll("#" + this.myId +" .nav-ov button.active").forEach((e)=>{
                          e.classList.remove("active");
                          tElem.classList.remove(e.dataset.class);
                        });
  }

 openImage(src) {
    let div = document.querySelector("#" + this.myId +" .backImage img");
    div.style.top="0px";
    div.style.left="0px";
    document.querySelector("#" + this.myId +" div.album").classList.add("hide"); 
    document.querySelector("#" + this.myId +" button[data-class='album']").classList.remove("active");
    document.querySelectorAll("#" + this.myId +" .album img.cur").forEach((e)=>e.classList.remove("cur")); 
    let imageSrc = src;
    let iOvE = document.querySelector("#" + this.myId);
    let iOv = iOvE.querySelector("div.backImage");
    let iOvImg = iOv.querySelector("img.picture")
    let mylink = iOvE.querySelector(".head .nav-ov a.ext");
    //console.log(src);
    let path = "#" + this.myId +" .album img[src='" + imageSrc + "']";
    document.querySelectorAll(path).forEach((e)=>e.classList.add("cur")); 
        
    let bigSrc = imageSrc;
    //console.log(this.#ovImages[imageSrc] );
    if (this.#ovImages[imageSrc] != ""   ) {   
        bigSrc = this.#ovImages[imageSrc];
        if (this.addPreviewDownload) {
            mylink.href = imageSrc ;
            mylink.style.display = "block";
        }
        else {
            mylink.href = "" ;
            mylink.style.display = "none";    
       }
    }
    iOvE.querySelector(".exifOverlay2").innerHTML = "";
    iOvE.querySelector(".exifdown").innerHTML = "";
    if (this.useExif) {
      //console.log("overlay",imageSrc);
      if (imageSrc in this.#cache.exif) {
        //console.log(this.#cache.exif[imageSrc])
        let cElem = this.#cache.exif[imageSrc];
        iOvE.querySelector(".exifOverlay2").innerHTML = cElem.line1 + cElem.line2 ;
        if (cElem.elem != null) iOvE.querySelector(".exifdown").innerHTML = cElem.elem.parentElement.querySelector(".exifdown").innerHTML;
      }
      else {
      //console.log("get exif:",bigSrc)
      this.makeExif(bigSrc, iOvE.querySelector(".exifOverlay2"));}    
    }
    
    //console.log(imageSrc, bigSrc, iOvImg.src);
    iOvE.querySelector(".bufferImage").classList.remove("dohide");
    iOvE.querySelector(".bufferImage").style.backgroundImage = "url('"+ iOvImg.src +"')"; 
    iOvE.querySelector(".bufferImage").src = iOvImg.getAttribute("src");
    iOvE.style.display = "block";
    iOv.classList.remove("unhide");
    iOvE.classList.add("progress");

    iOv.style.backgroundImage = "url('"+bigSrc+"')";
    iOvE.querySelector(".head .nav-ov a.download").href = bigSrc ;
    iOvImg.src = bigSrc ;
    
    let iPos = Object.keys(this.#ovImages).indexOf(imageSrc);
    //console.log(imageSrc,iPos);
    iOvE.dataset.pos = iPos;
    this.ivChangeNav(iPos, iOvE);
    this.showInfo(imageSrc, iPos, iOvE);
}

 switchImage(e) {
     let elem = e.target;
     let iPos = 0;
     while (!elem.classList.contains("dprev-btn")) {elem = elem.parentElement;}
     let direction ="next";
     if (elem.classList.contains("nav-prev")){
         direction ="prev";
     }
    let iOvE = document.querySelector("#" + this.myId +"");
    let cPos = parseInt(iOvE.dataset.pos);

    if (this.cylce == true) {
        // cycle
        if (direction == "next") {
            iPos = cPos >= Object.keys(this.#ovImages).length-1 ? 0 : cPos+1;
        }
        else {
             iPos = cPos <= 0 ? Object.keys(this.#ovImages).length-1 : cPos-1;
        }
    }
    else {

        // STOP 
        if (direction == "next"){
             iPos = Math.min(cPos+1, this.#ovImages.length-1);
        }
        else {
             iPos = Math.max(0, cPos-1);
        }
    }
    
        
    if (iPos!=cPos) {
        this.openImage(Object.keys(this.#ovImages)[iPos]);
    }

}

  // Header info: "3 / 6 · name". The name is the quoted author for an image in a quote,
  // else the poster; it links to the post the image is in, as an anchor on this page
  // (#post-<id>: no page reload; the gallery only has this page's images anyway).
  // Tooltip: the file's original name (from the post's attachment list), else the last
  // part of its address.
  showInfo(src, iPos, ov) {
    let info = ov.querySelector(".iv-info");
    if (!info) return;
    info.textContent = "";
    let total = Object.keys(this.#ovImages).length;
    let pos = document.createElement("span");
    pos.className = "iv-pos";
    pos.textContent = (iPos + 1) + "\u2009/\u2009" + total;   // thin spaces around the slash
    info.appendChild(pos);
    let el = this.#ovEls[src];
    let name = "", fileName = "", postLink = "";
    if (el) {
        let quote = el.closest("blockquote[data-author]");
        let post = el.closest("li.post");
        if (post && post.id) postLink = location.href.split("#")[0] + "#" + post.id;
        if (quote) name = quote.dataset.author.replace(/^@/, "");
        else if (post) {
            let a = post.querySelector("a.item-title[href*='/u/']");
            if (a) name = a.textContent.trim();
        }
        let link = el.parentElement && el.parentElement.href;
        if (link && post) {
            // (the link in the post may carry ?shva=1, the attachment list's does not)
            let bare = (u) => u.split("?")[0];
            let att = Array.from(post.querySelectorAll("a.attachment-name")).find((a) => bare(a.href) == bare(link));
            if (att) fileName = att.textContent.trim();
        }
    }
    if (!fileName) {
        let parts = src.split("?")[0].split("/").filter((p) => p);
        fileName = decodeURIComponent(parts[parts.length - 1] || "");
        if (/^\d+$/.test(fileName)) fileName = "";     // /a/thumb/<secret>/<id>/: no name
    }
    if (name) {
        let sep = document.createElement("span");
        sep.className = "iv-sep";
        sep.textContent = "\u00b7";
        let a = document.createElement(postLink ? "a" : "span");
        a.className = "iv-name";
        a.textContent = name;
        if (postLink) {
            a.href = postLink;
            a.addEventListener("click", (e) => { this.close(); });
        }
        info.appendChild(sep);
        info.appendChild(a);
    }
    info.title = fileName;
  }

 ivChangeNav(iPos, iOvE) {
    if (iPos == 0) {
         iOvE.querySelector("div.nav .left").classList.add("hide");
         iOvE.querySelector("div.nav .down").classList.remove("hide");
    }
    else {
         iOvE.querySelector("div.nav .down").classList.add("hide");
         iOvE.querySelector("div.nav .left").classList.remove("hide");
    }
    if (iPos == Object.keys(this.#ovImages).length-1) {
         iOvE.querySelector("div.nav .right").classList.add("hide");
         iOvE.querySelector("div.nav .up").classList.remove("hide");
    }
    else {
         iOvE.querySelector("div.nav .up").classList.add("hide");
         iOvE.querySelector("div.nav .right").classList.remove("hide");
    }
}

 ovNavi(e) {
    // slideshow album big full close
    let elem = e.target;
    while (elem.tagName.toUpperCase()!="BUTTON") {elem = elem.parentElement;}
    let tElem = document.getElementById(this.myId);
    let isActive = elem.classList.contains("active");
    let action = elem.dataset.class;
    let div = document.querySelector("#" + this.myId +" .backImage img");
    
    // reset
    document.querySelector("#" + this.myId +" div.album").classList.add("hide");       
    div.style.top="0px";
    div.style.left="0px"; 
    if (action == "close") {
      this.close();
    }
    else if (action == "full") {
        if (isActive) {
            tElem.classList.remove(elem.dataset.class);
            elem.classList.remove("active");        
        }
        else {
           tElem.classList.add(elem.dataset.class);
           elem.classList.add("active");        
        }
    }
    else {
        document.querySelectorAll("#" + this.myId +" .nav-ov button.radio-btn").forEach((e)=>{e.classList.remove("active");tElem.classList.remove(e.dataset.class);});
        if (isActive) {
            if (elem.dataset.class == "album") {  document.querySelector("#" + this.myId +" div.album").classList.add("hide"); }   
        }
        else {
           tElem.classList.add(elem.dataset.class);
           elem.classList.add("active");
           if (elem.dataset.class == "slideshow" ) document.querySelector("#" + this.myId +" div.nav-next").click();
           if (elem.dataset.class == "album") {  document.querySelector("#" + this.myId +" div.album").classList.remove("hide"); }   
        }      
    }


}

 loadedOvImage(e){
    //console.log("loaded:",e.target.src);
    document.querySelector("#" + this.myId +"").classList.remove("progress");
    //e.addEventListener('load',loadedOvImage(e));
    //cursor: progress;
    //console.log(this.timeout);
    if (document.querySelector("#" + this.myId +" button[data-class='slideshow']").classList.contains("active") ) {
        setTimeout((e)=>{
              if (document.querySelector("#" + this.myId +" button[data-class='slideshow']").classList.contains("active") ) document.querySelector("#" + this.myId +" div.nav-next").click();
             }
             , this.timeout); 
    }
    setTimeout((e)=>{
      document.querySelector("#" + this.myId +" .bufferImage").classList.add("dohide");  
      document.querySelector("#" + this.myId +" .bufferImage img").classList.remove("lost");  
      document.querySelector("#" + this.myId +" .backImage").classList.add("unhide");
      },10);
}

 addImage(el) {
     if (!(el.getAttribute("src") in this.#ovImages)) {
        let pe = el.parentElement;
        let big = "";
        if (pe.hasAttribute("href")) big = pe.href;
        this.#ovImages[el.getAttribute("src")] = big; 
        this.#ovEls[el.getAttribute("src")] = el;
        let gal = document.querySelector("#" + this.myId +" div.album");
        let nImg = document.createElement("img");
        nImg.src = el.getAttribute("src");
        nImg.addEventListener('click',(e) =>{this.openImage(el.getAttribute("src"))});
        gal.appendChild(nImg);     
     }
}

getExifCache() {
  return this.#cache.exif;
}
    
 makeExif(src, elem) {
    if (src in this.#cache.exif) {
      if (elem!= null) {
        if (this.#cache.exif[src]["ready"] == true) {
            let line1 = this.#cache.exif[src].line1;
            let line2 = this.#cache.exif[src].line2;
            elem.innerHTML = line1 + line2 ;
            //console.log("exim in cache",src);
            if (elem.classList.contains("exifOverlay2")) {         
              //console.log("ov2");
              /*let spSrc = src.split('?')[0]
              spSrc = spSrc.split(window.location.host,2)
              if (spSrc.length>1) {
                src = spSrc[1]
              }
              else src = spSrc[0]*/
              let sel =".misago-markup a[href^='" + src +  "']";
              let a = document.querySelector(sel);
              let newEl = "";
              if (a != undefined) {              
                //console.log("no a elem");
                newEl = a.querySelector(".exifdown").innerHTML;
                }
              elem.parentElement.querySelector(".exifdown").innerHTML = newEl;
                            }
            }
            else {
                //console.log("exim cached not ready ",src)      
                this.#cache.exif[src].elems.push(elem);
            }
      }
      else {
      console.log("exim no elem ",src)
      }
    }
    else {
        this.setExifData(src, {"ready":false,"line1":"", "line2":"", "elem" : null ,"elems": []});        
        if (elem!= null) {this.#cache.exif[src].elems.push(elem)};
        let img = new Image();
        let toggle = (e)=>{let tel = e.target; while (!tel.classList.contains("exifbutton")){tel=tel.parentElement};tel.classList.toggle('show');e.preventDefault();e.stopPropagation()}
        let exifCache = this.#cache.exif;
        let exifToStore = this.#exifToStore;
        img.onload =(item) => {
            //console.log("exif",img.getAttribute("src");
            EXIF.getData(img, function() {
                //console.log(JSON.stringify(EXIF.getAllTags(this), null, "\t"));
                let iso = EXIF.getTag(this, "ISOSpeedRatings");
                let fmm = EXIF.getTag(this, "FocalLength");
                let brand = EXIF.getTag(this, "Make");
                let fmm35 = EXIF.getTag(this, "FocalLengthIn35mmFilm");
                let fnr = EXIF.getTag(this, "FNumber");
                let ex = EXIF.getTag(this, "ExposureTime");
                let model = EXIF.getTag(this, "Model");
                let line1 = "";
                let line2 = "";
                
                if (model!=undefined || brand!=undefined) {
                	if (model!=undefined && brand!=undefined) {
                	 	line1 = `<span>Camera: ${model}/${brand} </span>` ;
                	}
                	else {
                		line1 = `<span>Camera: ${model}${brand} </span>` ;
                	}
                
                }

                if (iso !=undefined ) {
                    line2 = `ISO${iso} ` ;
                }
                
                if (fmm != undefined){ 
                	line2 += `${fmm}mm `;
                    if (fmm35 != undefined && fmm35 != fmm && fmm35 != 0 ){ 
                	line2 += `(35mm eq. ${fmm35}mm) `;
                    }
                }
                if (ex != undefined){ 
                	if (ex<1) {
                    	ex = (1/ex).toFixed(0);
                    	ex = "1/" + ex;
    				    }
  				    line2 += `${ex}s `;
                }            
                
             if (fnr != undefined) {
                    fnr =fnr.toFixed(1);
                    line2 += `𝑓/${fnr}`;
             	}   
             	
    		    if (line2 != '') line2 = `<span>` + line2 +`</span>`;    
    		    
    		    exifCache[img.getAttribute("src")].line1 = line1;
    		    exifCache[img.getAttribute("src")].line2 = line2;
    		    exifCache[img.getAttribute("src")].ready = true;
    		    let exifrowshtml = '<button><span class="material-icon" >info_outline</span></button><div class="exifdown">';
    		    let exifdownhtml = '';
    		    let isExif = false;
    		    exifToStore.forEach((e)=> {
    		      let val = EXIF.getTag(this, e);
    		      if (val != undefined ) {isExif = true; 
      		      if (e == "FNumber") val = val.toFixed(1);
      		      if (e == "ExposureTime" && val<1) val = (1/val).toFixed(0);
      		      exifdownhtml +='<div >' + e +':'+  val + ' </div>'}
    		    });
    		    
    		    let exifrows;
    		    if (isExif) {
      		    exifrows = document.createElement("div");
      		    exifrows.classList.add("exifrow");
      		    exifrows.classList.add("exifbutton");
       		    exifrows.classList.add("exifbig");
              exifrows.innerHTML = exifrowshtml + exifdownhtml +"</div>" ;            
              exifrows.addEventListener("click",toggle);
             }
            
    		    while (exifCache[img.getAttribute("src")].elems.length>0) {
      		    let ediv = exifCache[img.getAttribute("src")].elems.pop();
              ediv.innerHTML = line1 + line2;
              if (isExif) {
                let start = ediv.parentElement.querySelector("img.exif");
                if (start == null) {
                  let exifdown = start.querySelector(".exifdown");
                  if (exifdown != null) exifdown.innerHTML=exifdownhtml;
                }
                else {
                  let base = document.createElement("div");
                  base.appendChild(exifrows);
                  base.classList.add("exifElem");
                  let exifdown = start.querySelector(".exifdown");
                  if (exifdown == null)                   
                    { 
                    let prev = start.parentElement;
                    exifCache[img.getAttribute("src")].elem = start;
                    base.insertBefore(start, base.firstChild);
                    //base.appendChild(start);
                    prev.appendChild(base);
                    }
                  else    
                    {exifdown.innerHTML=exifdownhtml}
                 }
              }
            } 
            });
        }
        img.addEventListener('load',(e)=>{img.onload(img)});
        img.src=src;
        /*if (img.complete) {
            console.log("exif ever?",img.scr)
            img.onload(img);
            }
       else {
            console.log("exif wrong?",spath);
            let prev = document.querySelector('a[href="' + spath + '"] div.exifOverlay');
            if (prev!= null) tDiv.innerHTML = prev.innerHTML;
        }*/
    }
}
  setExifData(src,data) {
    this.#cache.exif[src] = data;
  }

  resetGallery(){
    this.#ovImages = {}; 
    document.querySelector("#" + this.myId +" div.album").innerHTML = "";
    this.refreshGallery()
  }

 refreshGallery(){
        //console.log(document.querySelectorAll(".exif").length, document.querySelectorAll(this.selector+".exif").length);
        if (document.querySelectorAll(".exif").length+1 == document.querySelectorAll(this.selector+".exif").length) return;
        if (this.clearOnRefresh) {
            this.#ovImages = {}; 
            document.querySelector("#" + this.myId +" div.album").innerHTML = "";
        }
        //console.log("refresh images",this.selector);
        document.querySelectorAll(this.selector).forEach(
        (e) => {
            if (e.hasAttribute("src") && !e.classList.contains("exif")) {
                e.classList.add("exif");
                let newdiv = null;
                if (this.useExif) {
                    if (this.addExif) {
                        newdiv = document.createElement("div");
                        newdiv.classList.add("exifOverlay");           
                        e.parentElement.after(newdiv);
                    }
                    this.makeExif(e.getAttribute("src"), newdiv);
                }
                e.addEventListener('click',this.clickImage);
                this.addImage(e);
                //console.log("single",e.src);
            }
        }
    );
    Object.values(this.#plugins).forEach((plugin) => {
      if ("refresh" in plugin) {plugin.refresh()}
    });
}

}
function thePhotoGalleryBootstrap(selector) {
  thePhotoGalleryReady((e)=>{let gallery = new thePhotoGallery(selector); gallery.initGallery()});
}
// bootstrap single file only 
//thePhotoGalleryBootstrap(".slide img");

