// Rko Reader · III / III
// Load after jszip.min.js and page-flip.browser.js. No build step required.
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const on = (id, event, fn) => $(id).addEventListener(event, fn);
  const click = (id, fn) => on(id, "click", fn);
  const text = (id, value) => { $(id).textContent = value; };
  const show = (id, yes) => { $(id).hidden = !yes; };
  const pressed = (node, value) => node.setAttribute("aria-pressed", String(Boolean(value)));
  const part = (node, key) => node.querySelector('[data-part="' + key + '"]');
  const clone = id => $(id + "-template").content.firstElementChild.cloneNode(true);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => crypto.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const lower = s => String(s ?? "").normalize("NFC").toLocaleLowerCase();
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pad = n => String(n).padStart(2, "0");
  const countWords = s => (s.match(/\S+/gu) || []).length;
  const option = (label, value) => new Option(label, String(value));
  function el(tag, label, cls) {
    const n = document.createElement(tag);
    if (label != null) n.textContent = label;
    if (cls) n.className = cls;
    return n;
  }
  function button(label, action, cls) {
    const b = el("button", label, cls);
    b.type = "button";
    b.onclick = action;
    return b;
  }
  let messageTimer;
  function toast(message) {
    clearTimeout(messageTimer);
    const target = $("toast");
    const dialogs = all("dialog[open]");
    (dialogs.at(-1) || document.body).append(target);
    target.textContent = message;
    messageTimer = setTimeout(() => { target.textContent = ""; }, 4200);
  }
  function problem(error) {
    console.error(error);
    toast(error?.message || T("That action could not be completed."));
  }
  window.addEventListener("unhandledrejection", e => problem(e.reason));
  function ask(title, message) {
    const d = $("confirm-dialog");
    text("confirm-title", title);
    text("confirm-message", message);
    d.returnValue = "cancel";
    return new Promise(resolve => {
      d.addEventListener("close", () => resolve(d.returnValue === "confirm"), { once: true });
      d.showModal();
    });
  }
  let busy = false;
  async function task(label, fn) {
    if (busy) return;
    busy = true;
    text("loading-text", label);
    show("loading-overlay", true);
    $("main").inert = $("top-toolbar").inert = true;
    try { await fn(); }
    catch (e) { problem(e); }
    finally {
      busy = false;
      $("main").inert = $("top-toolbar").inert = false;
      show("loading-overlay", false);
    }
  }

  // Keep the original database version, keys and unknown record fields.
  let db;
  function connect() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("PageFlipLibraryDB", 2);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains("books")) d.createObjectStore("books", {keyPath:"id"});
      };
      req.onsuccess = () => {
        db = req.result;
        db.onversionchange = () => { db.close(); toast(T("Library updated in another window. Reopen Rko Reader.")); };
        resolve();
      };
      req.onblocked = () => toast(T("Close the other Rko Reader window to finish opening your library."));
      req.onerror = () => reject(req.error);
    });
  }
  function store(mode, operation) {
    return new Promise((resolve, reject) => {
      if (!db) return reject(new Error(T("Library storage is unavailable. Reopen the app.")));
      const tx = db.transaction("books", mode);
      const req = operation(tx.objectStore("books"));
      tx.oncomplete = () => resolve(req?.result);
      tx.onabort = () => reject(tx.error || new Error(T("Library changes were not saved.")));
    });
  }
  const fetchBook = id => store("readonly", s => s.get(id));
  const putBook = book => store("readwrite", s => s.put(book));
  let language="en";
  const kaLabels={
  "Rko Reader": "Rko Reader",
  "Skip to content": "შინაარსზე გადასვლა",
  "Rko Reader home": "Rko Reader-ის მთავარი გვერდი",
  "Workspace": "სამუშაო სივრცე",
  "Desk": "მერხი",
  "Library": "ბიბლიოთეკა",
  "Journals": "დღიურები",
  "Search workspace": "ძიება სამუშაო სივრცეში",
  "Search": "ძიება",
  "Settings": "პარამეტრები",
  "Import": "იმპორტი",
  "Reading desk": "სამკითხველო მერხი",
  "Today's reading goal": "დღევანდელი მიზანი",
  "Today’s reading": "დღეს წავიკითხე",
  "Collapse": "აკეცვა",
  "Reading goal": "კითხვის მიზანი",
  "Daily goal in minutes": "დღიური მიზანი წუთებში",
  "Save": "შენახვა",
  "Notes": "ჩანაწერები",
  "Essays": "ესეები",
  "Highlights": "მონიშვნები",
  "A quiet place": "მშვიდი ადგილი",
  "to read.": "საკითხავად.",
  "Import an EPUB": "EPUB-ის დამატება",
  "Choose a book": "წიგნის არჩევა",
  "Notepad": "ბლოკნოტი",
  "Expand notepad": "ბლოკნოტის გაშლა",
  "A line worth remembering…": "სტრიქონი, რომელიც უნდა დაიმახსოვრო…",
  "Save as note": "ჩანაწერად შენახვა",
  "Drag to move · Click to start or pause a coffee break": "გადასაადგილებლად გადაათრიეთ · შესვენების დასაწყებად ან შესაჩერებლად დააწკაპუნეთ",
  "Coffee break": "შესვენება ყავისთვის",
  "Drag to move · Click to start or pause a tea break": "გადასაადგილებლად გადაათრიეთ · შესვენების დასაწყებად ან შესაჩერებლად დააწკაპუნეთ",
  "Tea break": "შესვენება ჩაისთვის",
  "Reset desk layout": "საწყისი განლაგება",
  "Reset timer": "ტაიმერის განულება",
  "Shelf display": "თაროს ხედი",
  "Covers": "ყდები",
  "Spines": "ყუები",
  "Reading status": "კითხვის სტატუსი",
  "All books": "ყველა წიგნი",
  "To read": "წასაკითხი",
  "Reading": "ვკითხულობ",
  "Finished": "წაკითხული",
  "Filter by author": "ავტორის მიხედვით გაფილტვრა",
  "All authors": "ყველა ავტორი",
  "Sort books": "წიგნების დალაგება",
  "Custom": "ჩემი განლაგება",
  "Recent activity": "ბოლო აქტივობა",
  "Date added": "დამატების თარიღი",
  "Title": "სათაური",
  "Author": "ავტორი",
  "Books": "წიგნები",
  "Your library is empty": "ბიბლიოთეკა ცარიელია",
  "Import EPUBs": "EPUB ფაილების დამატება",
  "Clear filters": "ფილტრების გასუფთავება",
  "Journals section": "დღიურების განყოფილება",
  "New note": "ახალი ჩანაწერი",
  "Expand": "გაშლა",
  "Search journals": "ძიება დღიურებში",
  "Contents": "სარჩევი",
  "Entries": "ჩანაწერები",
  "No entries yet.": "ჩანაწერები ჯერ არ არის.",
  "Writing space": "საწერი სივრცე",
  "Linked book": "დაკავშირებული წიგნი",
  "No linked book": "წიგნის გარეშე",
  "Delete": "წაშლა",
  "Entry title": "ჩანაწერის სათაური",
  "Untitled": "უსათაურო",
  "Formatting": "ფორმატირება",
  "Paragraph style": "აბზაცის სტილი",
  "Body": "ტექსტი",
  "Heading": "სათაური",
  "Subtitle": "ქვესათაური",
  "Font size": "შრიფტის ზომა",
  "Size": "ზომა",
  "10 px": "10 px",
  "13 px": "13 px",
  "16 px": "16 px",
  "18 px": "18 px",
  "24 px": "24 px",
  "32 px": "32 px",
  "48 px": "48 px",
  "Bold": "მუქი",
  "B": "B",
  "Italic": "დახრილი",
  "I": "I",
  "Strikethrough": "გადახაზული",
  "S": "S",
  "Bullets": "მარკირებული სია",
  "Numbered list": "დანომრილი სია",
  "Align left": "მარცხნივ გასწორება",
  "Center": "ცენტრში გასწორება",
  "Align right": "მარჯვნივ გასწორება",
  "Justify": "ორივე კიდეზე გასწორება",
  "Undo": "გაუქმება",
  "Redo": "გამეორება",
  "Clear formatting": "ფორმატირების გასუფთავება",
  "Tx": "Tx",
  "Gold highlight": "ოქროსფრად მონიშვნა",
  "Sage highlight": "მწვანედ მონიშვნა",
  "Blue highlight": "ცისფრად მონიშვნა",
  "Rose highlight": "ვარდისფრად მონიშვნა",
  "Entry text": "ჩანაწერის ტექსტი",
  "0 words": "0 სიტყვა",
  "Start a note": "ჩანაწერის დაწყება",
  "Book reader": "წიგნის წამკითხველი",
  "Chapters": "თავები",
  "Reading appearance": "კითხვის პარამეტრები",
  "Aa": "Aa",
  "Bookmark page": "სანიშნეს დამატება",
  "Annotations": "ანოტაციები",
  "Previous page": "წინა გვერდი",
  "Book pages": "წიგნის გვერდები",
  "Next page": "შემდეგი გვერდი",
  "Page 1": "გვერდი 1",
  "Go to page": "გვერდზე გადასვლა",
  "Selected text": "არჩეული ტექსტი",
  "Highlight in yellow": "ყვითლად მონიშვნა",
  "Highlight in green": "მწვანედ მონიშვნა",
  "Highlight in blue": "ლურჯად მონიშვნა",
  "Highlight in pink": "ვარდისფრად მონიშვნა",
  "Define": "განმარტება",
  "Google": "Google",
  "Open this book": "წიგნის გახსნა",
  "Close book menu": "წიგნის მენიუს დახურვა",
  "Open": "გახსნა",
  "Edit cover": "ყდის შეცვლა",
  "Mark as finished": "წაკითხულად მონიშვნა",
  "Mark as to be read": "წასაკითხებში დამატება",
  "Mark as reading": "კითხვის დაწყება",
  "Book details": "წიგნის დეტალები",
  "Close details": "დეტალების დახურვა",
  "Read book": "წაკითხვა",
  "Change cover": "ყდის შეცვლა",
  "Remove from library": "ბიბლიოთეკიდან წაშლა",
  "View highlights": "მონიშვნების ნახვა",
  "Cover & spine": "ყდა და ყუა",
  "Cancel cover changes": "ცვლილებების გაუქმება",
  "Find artwork": "ყდის მოძიება",
  "Search Open Library": "ძიება Open Library-ში",
  "Title, author or ISBN": "სათაური, ავტორი ან ISBN",
  "Choose local image": "სურათის არჩევა",
  "Use EPUB cover": "EPUB-ის ყდის გამოყენება",
  "Search to see available editions.": "ხელმისაწვდომი გამოცემების სანახავად გამოიყენეთ ძიება.",
  "Available covers": "ხელმისაწვდომი ყდები",
  "More editions": "სხვა გამოცემები",
  "Shelf preview": "ხედი თაროზე",
  "Match spine to cover": "ყუის ფერის ყდასთან შეხამება",
  "Spine crop": "ყდის ფრაგმენტი ყუაზე",
  "Spine colors": "ყუის ფერები",
  "Binding": "ყუა",
  "Lettering": "წარწერა",
  "Detail": "დეტალი",
  "Download image": "სურათის ჩამოტვირთვა",
  "Cancel": "გაუქმება",
  "Save cover & spine": "ყდისა და ყუის შენახვა",
  "Close search": "ძიების დახურვა",
  "Search books and journals": "ძიება წიგნებსა და დღიურებში",
  "Books, authors, notes or highlights": "წიგნები, ავტორები, ჩანაწერები ან მონიშვნები",
  "Close settings": "პარამეტრების დახურვა",
  "Reader name": "მკითხველის სახელი",
  "Appearance": "იერსახე",
  "Light": "ღია",
  "Dark": "მუქი",
  "System": "სისტემური",
  "Desk drink": "სასმელი მერხზე",
  "Coffee": "ყავა",
  "Tea": "ჩაი",
  "Spine blur": "ყუის გამოსახულების დაბინდვა",
  "Daily reading goal in minutes": "კითხვის დღიური მიზანი წუთებში",
  "Break length in minutes": "შესვენების ხანგრძლივობა წუთებში",
  "Show notepad on the desk": "ბლოკნოტის ჩვენება მერხზე",
  "Library management": "ბიბლიოთეკის მართვა",
  "Reset library…": "ბიბლიოთეკის გასუფთავება…",
  "Save settings": "პარამეტრების შენახვა",
  "Close appearance": "იერსახის პარამეტრების დახურვა",
  "Typeface": "შრიფტი",
  "Modern sans": "თანამედროვე",
  "Georgia": "Georgia",
  "Garamond": "Garamond",
  "System sans": "სისტემური",
  "Verdana": "Verdana",
  "Monospace": "თანაბარსიგანიანი",
  "Text size": "ტექსტის ზომა",
  "Smaller text": "ტექსტის შემცირება",
  "A−": "A−",
  "17 px": "17 px",
  "Larger text": "ტექსტის გაზრდა",
  "A+": "A+",
  "Paper": "ქაღალდი",
  "Ink": "მელანი",
  "Restore defaults": "საწყისი პარამეტრების აღდგენა",
  "Close chapters": "თავების დახურვა",
  "Table of contents": "სარჩევი",
  "Close annotations": "ანოტაციების დახურვა",
  "Bookmarks": "სანიშნეები",
  "Definition": "განმარტება",
  "Close definition": "განმარტების დახურვა",
  "Search on Google": "ძიება Google-ში",
  "Reset library": "ბიბლიოთეკის გასუფთავება",
  "Also permanently delete any checked items": "სამუდამოდ წაიშლება მონიშნული მონაცემებიც",
  "Book highlights": "წიგნებში მონიშვნები",
  "Reading positions, status and daily statistics": "კითხვის პოზიციები, სტატუსი და დღიური სტატისტიკა",
  "Unchecked data is retained for reimport. Saved passages remain in Highlights. Personal journals and their highlights are always kept.": "მოუნიშნავი მონაცემები ხელახლა დამატებისთვის შენარჩუნდება. შენახული მონაკვეთები დარჩება მონიშვნებში. პირადი დღიურები და მათში მონიშნული ტექსტი ყოველთვის შენარჩუნდება.",
  "Review reset": "გადამოწმება",
  "Confirm removal": "წაშლის დადასტურება",
  "Remove": "წაშლა",
  "Working": "მიმდინარეობს დამუშავება",
  "Opening book…": "წიგნი იხსნება…",
  "Rko Reader requires JavaScript to open books and save reading progress.": "წიგნების გასახსნელად და კითხვის პროგრესის შესანახად Rko Reader-ს სჭირდება JavaScript.",
  "Book details and cover": "წიგნის დეტალები და ყდა",
  "Reading progress": "კითხვის პროგრესი",
  "That action could not be completed.": "მოქმედება ვერ შესრულდა.",
  "Library updated in another window. Reopen Rko Reader.": "ბიბლიოთეკა სხვა ფანჯარაში განახლდა. ხელახლა გახსენით Rko Reader.",
  "Close the other Rko Reader window to finish opening your library.": "ბიბლიოთეკის გასახსნელად დახურეთ Rko Reader-ის მეორე ფანჯარა.",
  "Library storage is unavailable. Reopen the app.": "ბიბლიოთეკა მიუწვდომელია. ხელახლა გახსენით აპი.",
  "Library changes were not saved.": "ბიბლიოთეკის ცვლილებები ვერ შეინახა.",
  "Could not read ": "ვერ მოხერხდა მონაცემის წაკითხვა — ",
  ". The original value was left intact.": ". საწყისი მონაცემი უცვლელია.",
  "Unreadable saved data": "შენახული მონაცემები არ იკითხება",
  "Could not save ": "ვერ მოხერხდა შენახვა — ",
  ". Check available storage.": ". შეამოწმეთ თავისუფალი ადგილი.",
  "Unknown author": "უცნობი ავტორი",
  "No cover artwork found.": "ყდის სურათი ვერ მოიძებნა.",
  "Use a JPEG, PNG or WebP image.": "გამოიყენეთ JPEG, PNG ან WebP სურათი.",
  "Choose an image under 25 MB.": "აირჩიეთ 25 მბ-ზე მცირე სურათი.",
  "No usable cover found.": "შესაფერისი ყდა ვერ მოიძებნა.",
  " in progress": "კითხულობთ {count} წიგნს",
  " — Book options": " — წიგნის მენიუ",
  "Added to To read": "დაემატა წასაკითხ წიგნებს",
  "Marked as finished": "მოინიშნა წაკითხულად",
  "Added to your desk": "დაემატა მერხზე",
  "No books match your filters": "ფილტრების შესაბამისი წიგნები ვერ მოიძებნა",
  "Details and cover for ": "დეტალები და ყდა — ",
  "Remove this book?": "წავშალოთ წიგნი?",
  " and its saved reading position, highlights and bookmarks will be removed. Your original file and journal entries will stay.": " წაიშლება კითხვის პოზიციასთან, მონიშვნებსა და სანიშნეებთან ერთად. საწყისი ფაილი და დღიურები შენარჩუნდება.",
  "Canceled": "გაუქმებულია",
  "Too many requests. Please try again later.": "ძალიან ბევრი მოთხოვნაა. სცადეთ მოგვიანებით.",
  "Request failed (": "მოთხოვნა ვერ შესრულდა (",
  "Preview unavailable": "გადახედვა შეუძლებელია",
  "Searching Open Library…": "მიმდინარეობს ძიება Open Library-ში…",
  "Select a cover to preview it.": "სანახავად აირჩიეთ ყდა.",
  "No covers found. Try the title alone or an ISBN.": "ყდა ვერ მოიძებნა. სცადეთ მხოლოდ სათაური ან ISBN.",
  "Open Library is unavailable. Check your connection or choose a local image.": "Open Library მიუწვდომელია. შეამოწმეთ ინტერნეტი ან აირჩიეთ სურათი მოწყობილობიდან.",
  "Preparing preview…": "მზადდება წინასწარი ხედი…",
  "Preview ready. Save to update your library.": "ყდა მზადაა. ბიბლიოთეკის გასაახლებლად შეინახეთ ცვლილებები.",
  "Image download failed. Try another edition or choose a local image.": "სურათი ვერ ჩამოიტვირთა. სცადეთ სხვა გამოცემა ან აირჩიეთ სურათი მოწყობილობიდან.",
  "Current cover": "მიმდინარე ყდა",
  "Search by title, author or ISBN.": "მოძებნეთ სათაურით, ავტორით ან ISBN-ით.",
  "Original EPUB cover": "EPUB-ის საწყისი ყდა",
  "Typeset cover": "ტექსტური ყდა",
  "Cover": "ყდა",
  "Image saved.": "სურათი შენახულია.",
  "Could not write the selected file. Check the app’s file permissions.": "ფაილი ვერ შეინახა. შეამოწმეთ აპის წვდომა ფაილებზე.",
  "This book is no longer available.": "წიგნი აღარ არის ხელმისაწვდომი.",
  "Cover and spine saved.": "ყდა და ყუა შენახულია.",
  "Invalid or unsupported EPUB markup.": "EPUB-ის ფორმატი არასწორია ან მხარდაჭერილი არ არის.",
  "No EPUB archive in this record. Import the original EPUB file.": "EPUB არქივი არ მოიძებნა. დაამატეთ საწყისი EPUB ფაილი.",
  "Place jszip.min.js beside main.js to read EPUB files.": "EPUB-ის წასაკითხად გადაიტანეთ jszip.min.js იმავე საქაღალდეში, სადაც main.js მდებარეობს.",
  "EPUB resources are too large to open safely.": "EPUB-ის ფაილები ზედმეტად დიდია უსაფრთხოდ გასახსნელად.",
  "EPUB package file is missing.": "EPUB-ის პაკეტის ფაილი ვერ მოიძებნა.",
  "too large": "ძალიან დიდია",
  "Section ": "ნაწილი ",
  "No readable content. Use a DRM-free, reflowable EPUB.": "წასაკითხი ტექსტი ვერ მოიძებნა. გამოიყენეთ DRM-ის გარეშე, მოქნილი განლაგების EPUB.",
  "Importing books…": "წიგნები ემატება…",
  "Importing ": "ემატება ",
  "EPUB exceeds 180 MB.": "EPUB აღემატება 180 მბ-ს.",
  " already in library": " უკვე ბიბლიოთეკაშია",
  "Enlarge the reader window to fit the page.": "გვერდის ჩასატევად გაზარდეთ ფანჯარა.",
  "Page ": "გვ. ",
  " of ": " / ",
  "Opening ": "იხსნება ",
  "This book was removed.": "წიგნი წაშლილია.",
  "Laying out pages…": "გვერდები მზადდება…",
  " unreadable EPUB sections were skipped.": " წაუკითხავი ნაწილი გამოტოვებულია.",
  "Remove highlight?": "წავშალოთ მონიშვნა?",
  "No bookmarks yet.": "სანიშნეები ჯერ არ არის.",
  "Select text to highlight it.": "მონიშვნისთვის აირჩიეთ ტექსტი.",
  "Looking up…": "მიმდინარეობს ძიება…",
  "No definition found.": "განმარტება ვერ მოიძებნა.",
  "No English definition available. Check your connection or try Google.": "ინგლისური განმარტება ვერ მოიძებნა. შეამოწმეთ კავშირი ან მოძებნეთ Google-ში.",
  "Select text to highlight.": "აირჩიეთ მოსანიშნი ტექსტი.",
  "Open passage": "მონაკვეთის გახსნა",
  "Not saved": "ვერ შეინახა",
  "New essay": "ახალი ესე",
  "Start an essay": "ესეს დაწყება",
  "No matches.": "ვერაფერი მოიძებნა.",
  "Saved passages": "შენახული მონაკვეთები",
  "No matches": "ვერაფერი მოიძებნა",
  "Select a passage in a book to save it here.": "შესანახად მონიშნეთ ტექსტი წიგნში ან დღიურში.",
  "All highlights": "ყველა მონიშვნა",
  " · Archived": " · არქივი",
  "Reimport to open this passage": "გასახსნელად ხელახლა დაამატეთ წიგნი",
  "Removed book": "წაშლილი წიგნი",
  "Saved": "შენახულია",
  "Delete entry?": "წავშალოთ ჩანაწერი?",
  "Search your library and journal.": "მოძებნეთ ბიბლიოთეკასა და დღიურებში.",
  " · Highlight": " · მონიშვნა",
  "Note": "ჩანაწერი",
  "Essay": "ესე",
  "Reading goal saved.": "კითხვის მიზანი შენახულია.",
  " min of ": " წთ / ",
  "Reading summary, ": "კითხვის შეჯამება, ",
  " minutes today": " წუთი დღეს",
  "m ": " წთ ",
  "s left": " წმ დარჩა",
  "Goal reached": "მიზანი მიღწეულია",
  "Pause break": "შეჩერება",
  "Break complete": "შესვენება დასრულდა",
  "Resume break": "გაგრძელება",
  " break complete.": " დასრულდა.",
  "’s reading desk": " — სამკითხველო მერხი",
  "Wait until the library is available.": "დაელოდეთ ბიბლიოთეკის ჩატვირთვას.",
  "Remove all ": "ბიბლიოთეკიდან წაიშლება ყველა წიგნი და ყდა. წიგნების რაოდენობა — ",
  " imported books and covers from Rko Reader. Your original EPUB files stay on disk. Choices below also apply to earlier resets.": ". საწყისი EPUB ფაილები დისკზე დარჩება. არჩევანი წინა გასუფთავებისას შენახულ მონაცემებზეც ვრცელდება.",
  "book highlights": "წიგნებში მონიშვნები",
  "reading progress and statistics": "კითხვის პროგრესი და სტატისტიკა",
  "Permanently reset library?": "გავასუფთაოთ ბიბლიოთეკა?",
  "This removes all ": "წაიშლება ",
  " imported books and covers": " წიგნი და მათი ყდები",
  " and deletes ": ". ასევე წაიშლება ",
  ". This cannot be undone. Personal journals stay intact.": ". ამ მოქმედებას ვერ გააუქმებთ. პირადი დღიურები შენარჩუნდება.",
  "Resetting library…": "ბიბლიოთეკა სუფთავდება…",
  "Reset cancelled. Insufficient space for retained data.": "გასუფთავება გაუქმდა. მონაცემების შესანახად ადგილი არ არის საკმარისი.",
  "Library reset.": "ბიბლიოთეკა გასუფთავებულია.",
  "Collapse notepad": "ბლოკნოტის აკეცვა",
  "Opening library…": "ბიბლიოთეკა იხსნება…",
  "Interface language": "ინტერფეისის ენა",
  "% read": "% წაკითხულია",
  " imported": " წიგნი დაემატა",
  " word": " სიტყვა",
  " words": " სიტყვა",
  " source": " წყარო",
  " sources": " წყარო",
  " entry": " ჩანაწერი",
  " entries": " ჩანაწერი",
  " min": " წთ",
  "bookmarks": "სანიშნეები",
  " break": "სთვის შესვენება"
};
  const T=label=>language==="ka" && Object.hasOwn(kaLabels,label)?kaLabels[label]:label;
  const locale=()=>language==="ka"?"ka-GE":"en-GB";
  // Capture only UI built into the app, before rendering any personal material.
  const controls=[];
  function captureControls(root) {
    if(!root?.childNodes) return;
    for(const node of root.childNodes) {
      if(node.nodeType===3) {
        const raw=node.nodeValue, key=raw.trim();
        if(Object.hasOwn(kaLabels,key)) controls.push(()=>node.nodeValue=raw.replace(key,T(key)));
      } else if(node.nodeType===1 && !["script","style","noscript"].includes(node.localName)) {
        for(const attr of ["aria-label","title","placeholder"]) {
          const key=node.getAttribute(attr);
          if(key && Object.hasOwn(kaLabels,key)) controls.push(()=>node.setAttribute(attr,T(key)));
        }
        captureControls(node.content?.childNodes?node.content:node);
      }
    }
  }
  function translateControls(){
    document.documentElement.lang=language;
    controls.forEach(set=>set());
    for(const copy of all("#quick-format button")) {
      const original=all("#writing-tools button").find(b=>b.dataset.cmd===copy.dataset.cmd && b.dataset.color===copy.dataset.color);
      if(original){copy.title=original.title;copy.setAttribute("aria-label",original.title);}
    }
  }
  const invalidKeys = new Set();
  function read(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v) ?? fallback;
    } catch {
      invalidKeys.add(key);
      toast(T("Could not read ") + key + T(". The original value was left intact."));
      return fallback;
    }
  }
  function write(key, value, raw = false) {
    try {
      if (invalidKeys.has(key)) throw new Error(T("Unreadable saved data"));
      localStorage.setItem(key, raw ? value : JSON.stringify(value));
      return true;
    } catch {
      toast(T("Could not save ") + key + T(". Check available storage."));
      return false;
    }
  }
  const prefs = {
    dailyGoalMinutes: 90, coffeeBreakMinutes: 15, canvasEnabled: true, showCovers: true,
    readerName: "", ...read("workspace_prefs", {})
  };
  language=prefs.language==="ka"?"ka":"en";
  captureControls(document.body);
  translateControls();
  if(!["light","dark","system"].includes(prefs.theme)) prefs.theme=prefs.darkTheme?"dark":"light";
  const osTheme=window.matchMedia("(prefers-color-scheme: dark)");
  let draftTheme=prefs.theme;
  function setTheme(mode) {
    const effective=mode==="system"?(osTheme.matches?"dark":"light"):mode;
    document.documentElement.dataset.theme=effective;
    document.documentElement.style.colorScheme=effective==="light"?"only light":"dark";
    for(const n of all("[data-mode]")) pressed(n,n.dataset.mode===mode);
  }
  osTheme.addEventListener?.("change",()=>setTheme($("settings-dialog").open?draftTheme:prefs.theme));
  for(const n of all("[data-mode]")) n.onclick=()=>{ draftTheme=n.dataset.mode; setTheme(draftTheme); };
  on("settings-dialog","close",()=>setTheme(prefs.theme));
  function savePrefs() {
    prefs.darkTheme = prefs.theme === "dark";
    write("workspace_prefs", prefs);
  }
  const defaultType = {bg:"#f8f6f0", ink:"#292825", fontSize:17, fontFamily:$("font-family").value};
  const type = {...defaultType, ...read("reader_prefs", {})};
  const states = new Map();
  function state(b) {
    if (!states.has(b.id)) {
      const s = {lastPage:0, totalPages:0, ...read("book_" + b.id, {})};
      for (const key of ["bookmarks","highlights"]) if (!Array.isArray(s[key])) s[key] = [];
      if (!["read","reading","want"].includes(s.status)) {
        s.status = s.isRead || (s.totalPages > 2 && s.lastPage + 2 >= s.totalPages)
          ? "read" : s.lastPage > 0 ? "reading" : "want";
      }
      states.set(b.id, s);
    }
    return states.get(b.id);
  }
  function saveState(b) {
    const s = state(b);
    s.isRead = s.status === "read";
    return write("book_" + b.id, s);
  }
  const books = [];
  const findBook = id => books.find(b => String(b.id) === String(id));
  const recent = b => Number(state(b).lastOpened || b.lastOpened || b.addedAt || 0);
  const authorLabel=b=>b.author==="Unknown author"?T(b.author):b.author;
  function summary(r) {
    return {
      id:r.id, title:String(r.title || r.name || r.fileName || T("Untitled")),
      author:String(r.author || r.creator || "Unknown author"),
      coverDataUrl:r.coverDataUrl ?? r.cover ?? "", spine:r.spineColors, auto:r.spineAuto !== false,
      legacyCover:r.originalCover===undefined,
      wordCount:Number(r.wordCount) || 0, lastOpened:r.lastOpened, addedAt:r.addedAt || r.createdAt,
      fingerprint:r.fingerprint,spineCrop:r.spineCrop
    };
  }
  async function loadLibrary() {
    await connect();
    // Avoid keeping a second copy of every EPUB in memory.
    await new Promise((resolve,reject) => {
      const tx = db.transaction("books","readonly");
      const request = tx.objectStore("books").openCursor();
      request.onsuccess = () => {
        const c = request.result;
        if (c) { books.push(summary(c.value)); c.continue(); }
      };
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
  }

  // Quantize a small image. Favor the binding edge and vivid colors over white margins.
  const hex = rgb => "#" + rgb.map(n => clamp(Math.round(n),0,255).toString(16).padStart(2,"0")).join("");
  function luminance(rgb) {
    return rgb.map(c => c / 255).map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4)
      .reduce((sum,v,i) => sum + v * [.2126,.7152,.0722][i], 0);
  }
  function contrast(a,b) {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  function palette(pixels, width) {
    const bins = new Map();
    for (let i=0; i<pixels.length; i+=4) {
      if (pixels[i+3] < 150) continue;
      const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
      const key=(r>>5)*64 + (g>>5)*8 + (b>>5);
      const bin = bins.get(key) || {weight:0, sum:[0,0,0]};
      const chroma = Math.max(r,g,b)-Math.min(r,g,b);
      const w = ((i/4)%width < width*.21 ? 1.75 : 1) * (1 + chroma/95) *
        (Math.min(r,g,b) > 239 ? .29 : 1);
      bin.weight += w;
      bin.sum[0]+=r*w; bin.sum[1]+=g*w; bin.sum[2]+=b*w;
      bins.set(key,bin);
    }
    const colors = [...bins.values()].sort((a,b) => b.weight-a.weight)
      .map(v => v.sum.map(c => c/v.weight));
    const base = colors[0] || [38,52,46];
    const ink = contrast(base,[0,0,0]) > contrast(base,[255,255,255]) ? [0,0,0] : [255,255,255];
    const accent = colors.find(c => contrast(base,c)>2.25 && Math.max(...c)-Math.min(...c)>35)
      || colors.find(c => contrast(base,c)>2.5) || base.map((c,i) => .36*c+.64*ink[i]);
    return {base:hex(base), ink:hex(ink), accent:hex(accent)};
  }
  function fallback(b) {
    const colors = ["#233c36","#70362f","#444052","#2f4258","#664937","#393933"];
    const n = Array.from(b.title).reduce((a,c) => (a*31+c.codePointAt(0))>>>0,0);
    return {base:colors[n%colors.length], ink:"#fff9ec", accent:"#c7ad80"};
  }
  const validImage = s => typeof s === "string" && /^data:image\/(jpeg|jpg|png|gif|webp|avif|bmp);base64,/i.test(s);
  async function imageData(source) {
    if (!source) throw new Error(T("No cover artwork found."));
    const isBlob = source instanceof Blob;
    if (!isBlob && !validImage(source)) throw new Error(T("Use a JPEG, PNG or WebP image."));
    if (isBlob && source.size > 25*1024*1024) throw new Error(T("Choose an image under 25 MB."));
    const url = isBlob ? URL.createObjectURL(source) : source;
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const w=img.naturalWidth, h=img.naturalHeight;
      if (Math.min(w,h)<10) throw new Error(T("No usable cover found."));
      const canvas = el("canvas");
      canvas.width=54; canvas.height=80;
      const ctx=canvas.getContext("2d",{willReadFrequently:true});
      ctx.drawImage(img,0,0,54,80);
      const spine=palette(ctx.getImageData(0,0,54,80).data,54);
      const scale = Math.min(1, 1800/Math.max(w,h));
      canvas.width=Math.max(1,Math.round(w*scale)); canvas.height=Math.max(1,Math.round(h*scale));
      ctx.fillStyle="#fff"; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return {url:canvas.toDataURL("image/jpeg",.94), spine};
    } finally { if (isBlob) URL.revokeObjectURL(url); }
  }
  function titleSeed(b) {
    const seed=Array.from(b.title||"").reduce((x,c)=>(x*31+c.codePointAt(0))>>>0,7);
    return seed;
  }
  function cropPosition(b) {
    const seed=titleSeed(b);
    return b.spineCrop??(seed%2?9+seed%16:76+seed%16);
  }
  // Bound contrast even where the faint jacket crop is pure black or white.
  function bindingPalette(rgb) {
    const dark=luminance(rgb)<.19;
    const ink=dark?[255,253,245]:[22,24,24];
    const target=dark?0:255;
    let base=rgb;
    for(let step=0;step<=100;step++) {
      base=rgb.map(c=>Math.round(c+(target-c)*step/100));
      const worst=base.map(c=>Math.round(.84*c+.16*(255-target)));
      if(contrast(worst,ink)>=4.6) break;
    }
    return {base:hex(base),ink:hex(ink)};
  }
  function volume(b) {
    const v=clone("volume"), seed=titleSeed(b);
    v.style.setProperty("--crop",cropPosition(b)+"%");

    const colors=b.spine || fallback(b);
    const rgb=String(colors.base).match(/[a-f0-9]{2}/gi)?.map(x=>parseInt(x,16));
    if(rgb?.length===3) {
      const palette=bindingPalette(rgb);
      v.style.setProperty("--mark-ink",palette.ink);
      if(b.auto!==false) {
        v.style.setProperty("--title-ink",palette.ink);
        v.style.setProperty("--binding-color",palette.base);
      }
    }
    for (const k of ["base","ink","accent"]) v.style.setProperty("--spine-"+k, colors[k]);
    for (const k of ["title","author"]) all('[data-part="'+k+'"]',v).forEach(n => n.textContent=k==="author"?authorLabel(b):b[k]);
    if (validImage(b.coverDataUrl)) {
      const jacket=part(v,"image"), band=part(v,"band"), paper=part(v,"fallback");
      paper.hidden=true;
      jacket.onerror=()=>{ jacket.hidden=band.hidden=true; paper.hidden=false; };
      for (const img of [jacket,band]) { img.hidden=false; img.src=b.coverDataUrl; }
    }
    return v;
  }
  async function matchOldCovers() {
    for (const b of books.slice()) {
      if (!b.spine && (b.legacyCover || validImage(b.coverDataUrl) || b.coverDataUrl instanceof Blob)) {
        const before=b.coverDataUrl;
        try {
          const src=validImage(before) || before instanceof Blob ? before : (await unpack(await fetchBook(b.id),false)).cover;
          if(!src) continue;
          const result=await imageData(src);
          if (b.coverDataUrl!==before || b.spine) continue;
          b.coverDataUrl=result.url;
          b.spine=result.spine;
          if(b.legacyCover) b.recoveredOriginal=result.url;
          all("[data-art-id]").filter(n=>n.dataset.artId===String(b.id)).forEach(n=>n.replaceChildren(volume(b))); scheduleShelves();
        } catch { /* Keep a typeset fallback if the old image cannot be decoded. */ }
        await wait(12);
      }
    }
  }
  function art(node,b) {
    node.dataset.artId=String(b.id);
    node.replaceChildren(volume(b));
  }

  // Desk and collection.
  let view="desk", featured, detailsBook, filter="all";
  const percent = s => s.status==="read" ? 100 : s.totalPages ? clamp(Math.round(100*(s.lastVisiblePage || s.lastPage+1)/s.totalPages),0,100) : 0;
  const table=$("tabletop");
  const places=read("acorn_desk_v1",{});
  const defaults={notes:[.018,.80],essays:[.114,.83],highlights:[.21,.86],goal:[.035,.085],coffee:[.9,.04],tea:[.9,.04],pad:[.97,.92],welcome:[.43,.37]};
  let topLayer=10, moving=null, drink=prefs.drink==="tea"?"tea":"coffee", draftDrink=drink;
  const pieceBounds=n=>[Math.max(0,table.clientWidth-n.offsetWidth),Math.max(0,table.clientHeight-n.offsetHeight)];
  function place(n) {
    const key=n.dataset.piece;
    if(n.hidden || !table.clientWidth) return;
    const journalSlot=["notes","essays","highlights"].indexOf(key);
    const origin=journalSlot<0?defaults[key]:[.019+journalSlot*(n.offsetWidth+10)/Math.max(1,table.clientWidth-n.offsetWidth),defaults[key][1]];
    const [x,y,z]=places[key] || origin || [.5,.5];
    const [w,h]=pieceBounds(n);
    n.style.left=Math.round(clamp(x,0,1)*w)+"px";
    n.style.top=Math.round(y*h)+"px";
    if(key==="goal") positionGoal();
    if(z) { n.style.zIndex=z; topLayer=Math.max(topLayer,z); }
  }
  function arrange() { if(view==="desk") all(".movable",table).forEach(place); }
  window.addEventListener("resize",()=>{ if(view==="desk" && !moving) desk(); });
  click("reset-desk",()=>{
    for(const k of Object.keys(places)) delete places[k];
    write("acorn_desk_v1",places);
    all(".movable",table).forEach(n=>n.style.zIndex="");
    topLayer=10; arrange();
  });
  table.addEventListener("pointerdown",e=>{
    const n=e.target.closest(".movable");
    if(!n || !e.isPrimary || e.button!==0 || e.target.closest("textarea,input,select,#goal-summary") ||
        (e.target.closest("button") && e.target.closest("button")!==n && !e.target.closest("#goal-toggle")) ||
        $("canvas-expand-btn").getAttribute("aria-pressed")==="true") return;
    n.style.zIndex=++topLayer;
    moving={n,id:e.pointerId,x:e.clientX,y:e.clientY,left:n.offsetLeft,top:n.offsetTop};
    n.setPointerCapture(e.pointerId);
  });
  table.addEventListener("pointermove",e=>{
    if(!moving || moving.id!==e.pointerId) return;
    const {n,x,y,left,top}=moving;
    const dx=e.clientX-x,dy=e.clientY-y;
    if(!moving.drag && Math.hypot(dx,dy)<5) return;
    moving.drag=true; n.classList.add("lifting");
    const [w,h]=pieceBounds(n);
    n.style.left=clamp(left+dx,0,w)+"px";
    n.style.top=clamp(top+dy,0,h)+"px";
    if(n===dial) positionGoal();
  });
  function releasePiece(e) {
    if(!moving || e.pointerId!==moving.id) return;
    const {n,drag}=moving;
    moving=null;
    if(!drag) return;
    n.classList.remove("lifting");
    const [w,h]=pieceBounds(n);
    places[n.dataset.piece]=[n.offsetLeft/(w||1),n.offsetTop/(h||1),Number(n.style.zIndex)];
    write("acorn_desk_v1",places);
    const skip=event=>{event.preventDefault();event.stopImmediatePropagation();};
    n.addEventListener("click",skip,{capture:true,once:true});
    setTimeout(()=>n.removeEventListener("click",skip,true),0);
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"]) table.addEventListener(name,releasePiece);
  for(const cup of all(".drink")) cup.onclick=()=>{
    drink=cup.dataset.piece;
    $("espresso-toggle").click();
  };
  function desk() {
    const active=books.filter(b=>state(b).status==="reading").sort((a,b)=>recent(b)-recent(a));
    featured=active[0];
    show("desk-empty",!featured);
    show("desk-start",!books.length);
    show("desk-go-library-btn",!!books.length);
    show("desk-list",!!active.length);
    text("desk-list",language==="ka"?T(" in progress").replace("{count}",active.length):active.length+" in progress");
    const surface=$("desk-books");
    surface.replaceChildren();
    const slots=active.length<=2 ? [[.38,.31],[.62,.47]] :
      [[.29,.06],[.54,.10],[.305,.965],[.56,.98]];
    // Keep every active title accessible. Each group of six gets another row.
    const columns=Math.max(2,Math.floor(table.clientWidth/195));
    if(table.clientWidth<900) slots.splice(0,slots.length,[.47,.1],[.45,.84]);
    if(table.clientWidth<550) slots.splice(0,slots.length,[.4,.42]);
    const rows=Math.ceil(Math.max(0,active.length-slots.length)/columns);
    table.style.setProperty("--extra",rows*275+"px");
    const base=table.clientHeight-rows*275;
    active.forEach((b,i)=>{
      const n=el("button",null,"movable desk-volume");
      n.type="button"; n.dataset.bookId=String(b.id); n.dataset.action="menu";
      n.dataset.piece="book:"+b.id;
      n.setAttribute("aria-haspopup","dialog"); n.setAttribute("aria-label",b.title+T(" — Book options"));
      n.title=b.title+" — "+authorLabel(b);
      n.style.setProperty("--angle",[-4,3,-2,5,-5][i%5]+"deg");
      // A stable, slightly off-centre insertion point for each edition.
      const seed=titleSeed({title:String(b.fingerprint||b.id||b.title)});
      n.style.setProperty("--ribbon-x",(52+seed%17)+"%");
      n.style.setProperty("--board-color",b.spine?.base||fallback(b).base);
      const wrap=el("span",null,"desk-cover");
      art(wrap,b);
      n.append(wrap,el("small",percent(state(b))+"%"));
      surface.append(n);
      const [w,h]=pieceBounds(n);
      const slot=slots[i]||[0,0];
      defaults[n.dataset.piece]=i<slots.length ? [slot[0],slot[1]*(base-n.offsetHeight)/(h||1)] :
        [(.5+(i-slots.length)%columns)/columns,(base+Math.floor((i-slots.length)/columns)*275+10)/(h||1)];
    });
    arrange();
  }
  click("desk-list",()=>{filter="reading";$("library-author").value="";});
    // A single order is shared by the two shelf views. Filtered moves only
  // permute visible slots, so hidden books retain their positions.
  const collection=$("library-books");
  const orderSelect=$("library-sort");
  if(["recent","added","title","author","custom"].includes(prefs.orderBy)) orderSelect.value=prefs.orderBy;
  let orderedIds=[], shelfDrag=null, paintFrame=0;
  function sortedBooks(items,sort,custom=[]) {
    const rank=new Map(custom.map((id,i)=>[String(id),i]));
    return items.slice().sort((a,b)=>{
      if(sort==="custom") return (rank.get(String(a.id))??Infinity)-(rank.get(String(b.id))??Infinity) || (b.addedAt||0)-(a.addedAt||0);
      if(sort==="added") return (b.addedAt||0)-(a.addedAt||0);
      if(sort==="title" || sort==="author") return a[sort].localeCompare(b[sort]) || a.title.localeCompare(b.title);
      return recent(b)-recent(a);
    });
  }
  function reorderSlots(full,visible,from,to) {
    const set=new Set(visible), next=visible.slice();
    next.splice(to,0,next.splice(from,1)[0]);
    let k=0;
    return full.map(id=>set.has(id)?next[k++]:id);
  }
  function commitOrder(rows,from,to) {
    if(from===to || from<0 || to<0 || to>=rows.length) return;
    const ids=rows.map(n=>n.dataset.bookId);
    const next=reorderSlots(orderedIds,ids,from,to);
    const updated={...prefs,orderBy:"custom",shelfOrder:next};
    if(!write("workspace_prefs",updated)) return;
    Object.assign(prefs,updated);
    orderSelect.value="custom";
    library();
    const moved=all(".shelf-item",collection)[to];
    moved?.querySelector(".book-open")?.focus({preventScroll:true});
  }

  function fitBinding(binding) {
    if(!binding.clientHeight) return;
    for(const slot of all(".binding-title",binding)) {
      if(!slot.textContent) continue;
      if(!slot.firstElementChild) slot.replaceChildren(el("span",slot.textContent));
      const letters=slot.firstElementChild;
      // Size glyphs before rasterization. Keep the original binding transform.
      letters.style.fontSize="";letters.style.transform="";
      const maxHeight=slot.clientHeight-2, maxWidth=binding.clientWidth-3;
      if(maxHeight<=0 || maxWidth<=0) continue;
      const ratio=()=>Math.min(maxHeight/Math.max(1,letters.scrollHeight),
        maxWidth/Math.max(1,letters.offsetWidth));
      let factor=ratio();
      if(factor>=1) continue;
      let size=parseFloat(getComputedStyle(slot).fontSize);
      for(let pass=0;pass<4 && factor<1;pass++) {
        size=Math.max(.1,Math.floor(size*factor*100)/100);
        letters.style.fontSize=size+"px";
        factor=ratio();
      }
      if(factor<1) letters.style.transform="scale("+factor+")";
      else letters.style.transform="";
    }
  }
  function drawShelves() {
    if(view!=="library" || !collection.clientWidth) return;
    all(".shelf-ledge",collection).forEach(n=>n.remove());
    const lines=new Set();
    for(const row of all(".shelf-item",collection)) {
      const y=row.offsetTop+(collection.dataset.display==="covers" ? part(row,"art").offsetHeight : row.offsetHeight);
      lines.add(y);
    }
    for(const y of lines) {
      const ledge=el("li",null,"shelf-ledge");
      ledge.setAttribute("aria-hidden","true"); ledge.style.top=y+"px";
      collection.append(ledge);
    }
    if(collection.dataset.display==="spines") all(".binding",collection).forEach(fitBinding);
  }
  function scheduleShelves() {
    if(paintFrame || typeof requestAnimationFrame!=="function") return;
    paintFrame=requestAnimationFrame(()=>{
      paintFrame=0;drawShelves();
      if($("cover-dialog").open) all(".binding",$("cover-proof")).forEach(fitBinding);
    });
  }
  window.addEventListener("resize",scheduleShelves);
  document.fonts?.ready.then(scheduleShelves);
  if(window.ResizeObserver) new ResizeObserver(scheduleShelves).observe(collection);
  const rowList=()=>all(".shelf-item",collection);
  function dropSlot(rects,x,y) {
    let best=Infinity, at=0;
    rects.forEach((r,i)=>{
      const distance=Math.max(0,r.top-y,y-r.bottom)*10000 + Math.max(0,r.left-x,x-r.right);
      if(distance<best) { best=distance; at=i; }
    });
    const r=rects[at];
    return at+Number(x>=r.left+r.width/2);
  }
  function moveMarker(d) {
    const rects=d.rows.map(n=>n.getBoundingClientRect());
    const pos=dropSlot(rects,d.x,d.y);
    d.to=pos> d.from ? pos-1 : pos;
    const row=rects[pos] || rects.at(-1);
    const x=pos===rects.length?row.right+1:row.left-2;
    Object.assign(d.cursor.style,{left:x+"px",top:row.top+"px",height:row.height+"px"});
    d.cursor.hidden=d.to===d.from;
  }
  function autoScroll() {
    const d=shelfDrag;
    if(!d?.ghost) return;
    const amount=d.y<55?-12:d.y>innerHeight-55?12:0;
    if(amount) { window.scrollBy(0,amount); moveMarker(d); }
    d.frame=requestAnimationFrame(autoScroll);
  }
  collection.addEventListener("dragstart",e=>e.preventDefault());
  collection.addEventListener("pointerdown",e=>{
    const button=e.target.closest(".book-open");
    if(!button || e.button!==0 || !e.isPrimary || shelfDrag) return;
    const row=button.closest(".shelf-item"), rows=rowList();
    shelfDrag={row,rows,from:rows.indexOf(row),id:e.pointerId,x0:e.clientX,y0:e.clientY};
  });
  window.addEventListener("pointermove",e=>{
    const d=shelfDrag;
    if(!d || d.id!==e.pointerId) return;
    d.x=e.clientX; d.y=e.clientY;
    if(!d.ghost) {
      if(Math.hypot(d.x-d.x0,d.y-d.y0)<6) return;
      if(!d.row.isConnected || view!=="library") {shelfDrag=null;return;}
      collection.setPointerCapture(e.pointerId);
      const source=part(d.row,"art"),r=source.getBoundingClientRect();
      d.ghost=el("div",null,"moving-volume");
      d.ghost.dataset.display=collection.dataset.display;
      d.ghost.setAttribute("aria-hidden","true");
      d.ghost.append(source.firstElementChild.cloneNode(true));
      d.ghost.style.width=r.width+"px";
      d.ghost.style.setProperty("--book-h",r.height+"px");
      d.ghost.style.setProperty("--shelf-height",(r.height+14)+"px");
      d.dx=clamp(d.x0-r.left,0,r.width); d.dy=clamp(d.y0-r.top,0,r.height);
      d.cursor=el("div",null,"drop-line");
      document.body.append(d.ghost,d.cursor);
      d.row.classList.add("moving-from"); document.body.classList.add("sorting");
      d.frame=requestAnimationFrame(autoScroll);
    }
    d.ghost.style.transform="translate3d("+(d.x-d.dx)+"px,"+(d.y-d.dy-5)+"px,0) rotate(-2deg)";
    moveMarker(d);
  });
  function endMove(e) {
    const d=shelfDrag;
    if(!d || (e.pointerId!=null && d.id!==e.pointerId)) return;
    shelfDrag=null;
    if(!d.ghost) return;
    cancelAnimationFrame(d.frame);
    d.cursor.remove(); d.ghost.remove(); d.row.classList.remove("moving-from");
    document.body.classList.remove("sorting");
    if(collection.hasPointerCapture(d.id)) collection.releasePointerCapture(d.id);
    const cancelClick=event=>{ if(event.detail) {event.preventDefault();event.stopImmediatePropagation();} };
    collection.addEventListener("click",cancelClick,true);
    setTimeout(()=>collection.removeEventListener("click",cancelClick,true),0);
    const bounds=collection.getBoundingClientRect();
    if(e.type==="pointerup" && d.row.isConnected && e.clientY>=bounds.top-20 && e.clientY<=bounds.bottom+20 &&
       e.clientX>=bounds.left-30 && e.clientX<=bounds.right+30) {
      d.x=e.clientX;d.y=e.clientY; moveMarker(d);
      commitOrder(d.rows,d.from,d.to);
    }
  }
  for(const event of ["pointerup","pointercancel","blur"]) window.addEventListener(event,endMove);
  collection.addEventListener("lostpointercapture",e=>{ if(e.target===collection) endMove(e); });
  window.addEventListener("keydown",e=>{ if(e.key==="Escape") endMove(e); });
  collection.addEventListener("keydown",e=>{
    if(!e.altKey || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
    const rows=rowList(),from=rows.indexOf(e.target.closest(".shelf-item"));
    if(from<0) return;
    e.preventDefault();commitOrder(rows,from,from+(e.key==="ArrowLeft"?-1:1));
  });

  const quick=$("quick-book");
  function bookMenu(b,node,e) {
    detailsBook=b;
    text("quick-title",b.title);
    for(const n of all("[data-choice]",quick)) n.dataset.checked=String(n.dataset.choice===state(b).status);
    const source=node.querySelector?.(".volume") || node;
    const rect=source.getBoundingClientRect();
    const peek=$("cover-peek");
    art(peek,b);
    const spines=!!node.closest?.('[data-display="spines"]');
    const h=Math.min(innerHeight*.72,Math.max(155,rect.height*1.06));
    peek.style.width=(h*2/3)+"px";
    quick.showModal();
    const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    const flipSide=cx>innerWidth*.56;
    quick.dataset.reverse=String(flipSide);
    const left=cx-(flipSide?quick.offsetWidth-h/3:h/3);
    quick.style.left=clamp(left,12,innerWidth-quick.offsetWidth-12)+"px";
    quick.style.top=clamp(cy-quick.offsetHeight/2,12,innerHeight-quick.offsetHeight-12)+"px";
    if(!reduced() && peek.animate) {
      const target=peek.getBoundingClientRect();
      const dx=cx-target.left-target.width/2,dy=cy-target.top-target.height/2;
      peek.animate([
        {transform:"translate("+dx+"px,"+dy+"px) perspective(850px) rotateY("+(spines?-81:0)+"deg) scale(.943)"},
        {transform:"translate(0,0) perspective(850px) rotateY(0deg) scale(1)"}
      ],{duration:spines?465:290,easing:"cubic-bezier(.2,.78,.24,1)"});
    }
  }
  quick.addEventListener("click",e=>{
    const action=e.target.closest("[data-choice]")?.dataset.choice;
    if(!action) {
      const r=quick.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) quick.close();
      return;
    }
    const b=detailsBook;
    quick.close();
    if(action==="open") return openBook(b);
    if(action==="cover") return $("change-cover").click();
    if(action==="delete") return $("remove-book").click();
    const s=state(b);
    s.status=action;
    if(action==="reading") s.lastOpened=Date.now();
    if(saveState(b)) toast(({want:T("Added to To read"),read:T("Marked as finished"),reading:T("Added to your desk")})[action]);
    refresh();
  });
  function library() {
    const auth=$("library-author"), sort=$("library-sort").value, prev=auth.value;
    auth.replaceChildren(option(T("All authors"),""), ...[...new Set(books.map(b=>b.author))].sort((a,b)=>a.localeCompare(b)).map(a=>option(a==="Unknown author"?T(a):a,a)));
    auth.value=prev;
    if (auth.selectedIndex<0) auth.selectedIndex=0;
    const ordered=sortedBooks(books,sort,prefs.shelfOrder);
    orderedIds=ordered.map(b=>String(b.id));
    const list=ordered.filter(b=>(!auth.value||auth.value===b.author) && (filter==="all"||state(b).status===filter));
    const display=prefs.showCovers?"covers":"spines";
    all("button[data-display]").forEach(n=>pressed(n,n.dataset.display===display));
    all("[data-filter]").forEach(n=>pressed(n,n.dataset.filter===filter));
    text("library-total-count",list.length);
    show("library-empty",!list.length);
    show("clear-filters",!!books.length);
    text("library-empty-title",books.length?T("No books match your filters"):T("Your library is empty"));
    const root=$("library-books");
    root.dataset.display=display;
    const frag=document.createDocumentFragment();
    for(const b of list) {
      const item=clone("shelf-item"), s=state(b);
      item.dataset.bookId=String(b.id);
      const words=b.wordCount || 60000;
      item.style.setProperty("--spine-w",Math.round(clamp(29+words/4100,32,69))+"px");
      item.style.setProperty("--book-h",Math.round(clamp(185+Math.sqrt(words)*.19+(b.title.length*17)%55,220,313))+"px");
      item.title=b.title+" — "+authorLabel(b);
      art(part(item,"art"),b);
      part(item,"title").textContent=b.title;
      part(item,"author").textContent=authorLabel(b);
      part(item,"progress").hidden=s.status!=="reading";
      part(item,"progress").value=percent(s);
      item.querySelector(".book-more").setAttribute("aria-label",T("Details and cover for ")+b.title);
      frag.append(item);
    }
    root.replaceChildren(frag); scheduleShelves();
  }
  function refresh() {
    if (view==="desk") desk();
    if (view==="library") library();
    if (view==="journal") journal();
  }
  function navigate(next) {
    if (view==="reader" && next!=="reader") stopReader();
    view=next;
    document.body.dataset.view=next;
    for(const v of ["desk","library","journal","reader"]) show(v+"-view",v===view);
    all(".main-nav button").forEach(n=>{
      if(n.dataset.viewTarget===view) n.setAttribute("aria-current","page");
      else n.removeAttribute("aria-current");
    });
    pressed($("canvas-expand-btn"),false);
    refresh();
    window.scrollTo(0,0);
  }
  function details(b) {
    detailsBook=b;
    art($("detail-art"),b);
    text("detail-title",b.title);
    text("detail-author",authorLabel(b));
    $("detail-status").value=state(b).status;
    text("detail-progress",percent(state(b))+T("% read"));
    if (!$("book-dialog").open) $("book-dialog").showModal();
  }
  document.addEventListener("click", e=>{
    const node=e.target.closest("button");
    if (!node || node.disabled || busy) return;
    const d=node.dataset;
    if ("close" in d) return node.closest("dialog")?.close();
    if (d.viewTarget) return navigate(d.viewTarget);
    if (d.filter) { filter=d.filter; library(); return; }
    if (d.display) { prefs.showCovers=d.display==="covers"; savePrefs(); library(); return; }
    if (d.tool) return switchJournal(d.tool);
    if (d.action==="import") return $("epub-upload").click();
    if (d.action==="settings") return settings();
    const row=node.closest("[data-book-id]");
    const b=row ? findBook(row.dataset.bookId) : node.closest("#book-dialog") ? detailsBook : featured;
    if (!b) return;
    if (d.action==="menu") return bookMenu(b,node,e);
    if (d.action==="details") details(b);
    if (d.action==="read") openBook(b);
  });
  on("library-author","change",library);
  on("library-sort","change",()=>{prefs.orderBy=orderSelect.value;savePrefs();library();});
  click("clear-filters",()=>{ filter="all"; $("library-author").value=""; library(); });
  on("detail-status","change",e=>{
    const b=detailsBook;
    state(b).status=e.target.value;
    saveState(b); details(b); refresh();
  });
  click("remove-book",async()=>{
    const b=detailsBook;
    if (!await ask(T("Remove this book?"), b.title+T(" and its saved reading position, highlights and bookmarks will be removed. Your original file and journal entries will stay."))) return;
    await store("readwrite",s=>s.delete(b.id));
    if(reader?.book===b) navigate("library");
    books.splice(books.indexOf(b),1);
    states.delete(b.id);
    localStorage.removeItem("book_"+b.id);
    $("book-dialog").close();
    refresh();
  });
  click("detail-journal",()=>{
    $("book-dialog").close();
    switchJournal("highlights",detailsBook.id);
  });

  // Cover Studio. A draft is isolated from the book until the IndexedDB commit.
  let studio=null, nextRequest=0;
  const cache=new Map();
  function status(message, error=false) {
    text("cover-status",message);
    $("cover-status").dataset.state=error?"error":"ready";
  }
  async function request(url, signal, format="json") {
    const controller=new AbortController();
    const cancel=()=>controller.abort();
    if (signal?.aborted) throw new DOMException(T("Canceled"),"AbortError");
    signal?.addEventListener("abort",cancel,{once:true});
    const timer=setTimeout(cancel,18000);
    try {
      let res;
      try {
        res=await fetch(url,{signal:controller.signal, credentials:"omit",referrerPolicy:"no-referrer"});
      } catch(error) {
        // Optional Tauri HTTP support. Never send EPUB-provided URLs to native plugins.
        const http=window.__TAURI__?.http;
        const allowed=["https://openlibrary.org","https://covers.openlibrary.org","https://api.dictionaryapi.dev"];
        if(controller.signal.aborted || !http?.fetch || !allowed.includes(new URL(url).origin)) throw error;
        res=await http.fetch(url,{signal:controller.signal,method:"GET"});
      }
      if (!res.ok) throw new Error(res.status===429 ? T("Too many requests. Please try again later.") : T("Request failed (")+res.status+").");
      return await res[format]();
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort",cancel);
    }
  }
  async function catalog(path,signal) {
    if(cache.has(path)) return cache.get(path);
    const start=Math.max(Date.now(),nextRequest);
    nextRequest=start+1100;
    await wait(start-Date.now());
    const result=await request("https://openlibrary.org"+path,signal);
    if(cache.size>=25) cache.delete(cache.keys().next().value);
    cache.set(path,result);
    return result;
  }
  const coverURL=(key,size)=>"https://covers.openlibrary.org/b/"+key+"-"+size+".jpg?default=false";
  function isbnQuery(q) {
    const id=q.replace(/^isbn(?:-1[03])?:?\s*/i,"").replace(/[-\s]/g,"").toUpperCase();
    return /^(?:\d{9}[0-9X]|\d{13})$/.test(id)?id:"";
  }
  function editions(docs, entries=[], isbn="") {
    const out=new Map();
    function add(key,title,label) {
      if (/^(?:id\/[1-9]\d*|isbn\/[\dX]+)$/.test(key) && !out.has(key)) out.set(key,{key,title,label});
    }
    if (isbn) add("isbn/"+isbn,"ISBN match",isbn);
    const work=d=>add("id/"+d.cover_i,d.title,[d.author_name?.[0],d.first_publish_year].filter(Boolean).join(" · "));
    if (docs[0]) work(docs[0]);
    for (const e of entries) {
      for(const c of e.covers||[]) add("id/"+c,e.title || docs[0]?.title,[e.publishers?.[0],e.publish_date].filter(Boolean).join(" · "));
    }
    docs.slice(1).forEach(work);
    return [...out.values()];
  }
  function showEditions(s) {
    const end=Math.min(s.shown+12,s.results.length);
    const container=$("cover-results");
    for(;s.shown<end;s.shown++) {
      const item=s.results[s.shown];
      const n=clone("edition"), img=part(n,"thumbnail"), btn=n.querySelector("button");
      img.onerror=()=>{ img.hidden=true; part(n,"publisher").textContent=T("Preview unavailable"); };
      img.src=coverURL(item.key,"M");
      part(n,"edition").textContent=item.title;
      part(n,"publisher").textContent=item.label;
      btn.title=[item.title,item.label].filter(Boolean).join(" — ");
      btn.onclick=()=>chooseArt(s,async signal=>{
        const blob=await request(coverURL(item.key,"L"),signal,"blob");
        return {...await imageData(blob), caption:btn.title, source:item.key};
      },btn);
      container.append(n);
    }
    show("cover-more",s.shown<s.results.length);
  }
  on("cover-search-form","submit",async e=>{
    e.preventDefault();
    const s=studio, q=$("cover-query").value.trim();
    if (!s || !q) return;
    s.search?.abort();
    s.search=new AbortController();
    const signal=s.search.signal;
    s.shown=0; s.results=[];
    $("cover-results").replaceChildren();
    $("cover-results").setAttribute("aria-busy","true");
    show("cover-more",false);
    status(T("Searching Open Library…"));
    const isbn=isbnQuery(q);
    try {
      const params=new URLSearchParams({q:isbn?"isbn:"+isbn:q,fields:"key,title,author_name,cover_i,first_publish_year",limit:"36"});
      let docs=[];
      try { docs=(await catalog("/search.json?"+params,signal)).docs || []; }
      catch(e) { if (!isbn) throw e; }
      let entries=[];
      const id=docs[0]?.key?.split("/").pop();
      if (!signal.aborted && /^OL\d+W$/.test(id)) {
        try { entries=(await catalog("/works/"+id+"/editions.json?limit=70",signal)).entries || []; }
        catch { /* The main search still provides covers. */ }
      }
      if (signal.aborted || s!==studio) return;
      s.results=editions(docs,entries,isbn);
      showEditions(s);
      status(s.results.length ? T("Select a cover to preview it.") : T("No covers found. Try the title alone or an ISBN."));
    } catch(error) {
      if(!signal.aborted) status(T("Open Library is unavailable. Check your connection or choose a local image."),true);
    } finally {
      if(!signal.aborted) $("cover-results").setAttribute("aria-busy","false");
    }
  });
  click("cover-more",()=>showEditions(studio));
  on("spine-crop","input",e=>{
    if(!studio) return;
    studio.crop=Number(e.target.value);
    $("cover-proof").firstElementChild.style.setProperty("--crop",studio.crop+"%");
  });
  function proof(s) {
    $("spine-crop").value=s.crop;
    $("spine-crop").disabled=!s.draft.url;
    const colors=s.auto ? s.draft.spine : s.manual;
    $("cover-proof").replaceChildren(volume({...s.book,auto:s.auto,spineCrop:s.crop,coverDataUrl:s.draft.url,spine:colors}));
    text("cover-caption",s.draft.caption); scheduleShelves();
    $("spine-auto").checked=s.auto;
    $("spine-colors").disabled=s.auto;
    for (const key of ["base","ink","accent"]) $("spine-"+key).value=colors[key];
    $("apply-cover").disabled=!!s.pending;
    $("download-cover").disabled=!!s.pending || !s.draft.url;
  }
  async function chooseArt(s,load,btn) {
    s.image?.abort();
    s.image=new AbortController();
    const signal=s.image.signal;
    s.pending=true;
    proof(s);
    status(T("Preparing preview…"));
    try {
      const draft=await load(signal);
      if(signal.aborted || studio!==s) return;
      s.draft=draft;
      if(s.auto) s.manual={...draft.spine};
      all(".edition-choice").forEach(n=>pressed(n,n===btn));
      status(T("Preview ready. Save to update your library."));
    } catch(e) {
      if(!signal.aborted) status(btn ? T("Image download failed. Try another edition or choose a local image.") : e.message,true);
    } finally {
      if(!signal.aborted && studio===s) { s.pending=false; proof(s); }
    }
  }
  click("change-cover",()=>{
    const b=detailsBook;
    const s=studio={
      book:b,crop:cropPosition(b),auto:b.auto,manual:{...b.spine || fallback(b)},
      draft:{url:validImage(b.coverDataUrl)?b.coverDataUrl:"",spine:b.spine || fallback(b),caption:T("Current cover")},
      results:[],shown:0
    };
    text("cover-book-name",b.title);
    $("cover-query").value=[b.title,/^unknown/i.test(b.author)?"":b.author].join(" ").trim().slice(0,250);
    $("cover-results").replaceChildren();
    $("cover-results").setAttribute("aria-busy","false");
    show("cover-more",false);
    status(T("Search by title, author or ISBN."));
    proof(s);
    $("cover-dialog").showModal();
    if ((s.draft.url || b.coverDataUrl instanceof Blob) && (!b.spine || !b.auto)) {
      const draft=s.draft;
      imageData(b.coverDataUrl).then(result=>{
        if(s===studio && s.draft===draft) { Object.assign(draft,result); proof(s); }
      }).catch(()=>{});
    }
  });
  on("cover-dialog","close",()=>{
    studio?.search?.abort(); studio?.image?.abort(); studio=null;
    $("cover-results").replaceChildren();
    $("cover-proof").replaceChildren();
  });
  click("choose-cover-file",()=>$("cover-upload").click());
  on("cover-upload","change",e=>{
    const file=e.target.files[0]; e.target.value="";
    if(file) chooseArt(studio,async()=>({...await imageData(file),caption:file.name}));
  });
  click("restore-cover",()=>{
    const s=studio;
    chooseArt(s,async()=>{
      const record=await fetchBook(s.book.id);
      let original=record.originalCover;
      if (original===undefined) {
        try { original=(await unpack(record,false)).cover; }
        catch { original=record.coverDataUrl; }
      }
      return original ? {...await imageData(original),caption:T("Original EPUB cover"), original:true}
        : {url:"",spine:fallback(s.book),caption:T("Typeset cover"),original:true};
    });
  });
  on("spine-auto","change",e=>{
    const s=studio;
    if(!e.target.checked) s.manual={...s.draft.spine};
    s.auto=e.target.checked;
    proof(s);
  });
  for (const key of ["base","ink","accent"]) on("spine-"+key,"input",e=>{
    studio.manual[key]=e.target.value;
    proof(studio);
  });
  click("download-cover",async()=>{
    const s=studio;
    if (!s?.draft.url || s.pending) return;
    const a=el("a");
    a.download=(s.book.title.replace(/[\\/:*?"<>|\x00-\x1f]/g,"_").slice(0,100)||"Book")+" - cover."+
      (s.draft.url.match(/^data:image\/(\w+)/)?.[1] || "jpg").replace("jpeg","jpg");
    const url=s.draft.url, tauri=window.__TAURI__;
    const bytes=Uint8Array.from(atob(url.split(",")[1]),c=>c.charCodeAt(0));
    if(tauri?.dialog?.save && tauri?.fs?.writeFile) {
      let path;
      try {
        path=await tauri.dialog.save({defaultPath:a.download,filters:[{name:T("Cover"),extensions:[a.download.split(".").pop()]}]});
        if(!path) return;
        await tauri.fs.writeFile(path,bytes);
        status(T("Image saved."));
        return;
      } catch(error) {
        if(path) { status(T("Could not write the selected file. Check the app’s file permissions."),true); return; }
        console.warn("Using web download",error);
      }
    }
    const blob=new Blob([bytes],{type:url.slice(5,url.indexOf(";"))});
    const href=URL.createObjectURL(blob);
    a.href=href;
    $("cover-dialog").append(a);
    a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),60000);
  });
  click("apply-cover",async()=>{
    const s=studio;
    if(!s || s.pending || s.saving) return;
    s.saving=true;
    const dialog=$("cover-dialog");
    dialog.inert=true;
    const b=s.book;
    try {
      const r=await fetchBook(b.id);
      if(!r) throw new Error(T("This book is no longer available."));
      if(r.originalCover===undefined) {
        let original=b.recoveredOriginal || r.coverDataUrl || (validImage(r.cover)?r.cover:"");
        if(!original) {
          try {
            const jacket=(await unpack(r,false)).cover;
            if(jacket) original=(await imageData(jacket)).url;
          } catch { /* Original archive remains untouched. */ }
        }
        r.originalCover=original;
      }
      r.coverDataUrl=s.draft.url;
      r.spineAuto=s.auto; r.spineCrop=s.crop;
      r.spineColors=s.auto?s.draft.spine:s.manual;
      r.coverSource=s.draft.source || s.draft.caption;
      await putBook(r);
      Object.assign(b,summary(r));
      refresh();
      if(studio===s) { dialog.close(); if($("book-dialog").open) details(b); }
      toast(T("Cover and spine saved."));
    } finally { dialog.inert=false; s.saving=false; }
  });

  // EPUB 2/3. Only text, approved inline styles and local raster images reach the reader.
  function pathOf(base,href) {
    if(!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return "";
    let value=href.split(/[?#]/)[0];
    if(!value) return base;
    try { value=decodeURIComponent(value); } catch {}
    const parts=value.startsWith("/")?[]:base.split("/").slice(0,-1);
    for(const p of value.split("/")) {
      if(!p || p===".") continue;
      if(p==="..") { if (!parts.length) return ""; parts.pop(); }
      else parts.push(p);
    }
    return parts.join("/");
  }
  const nodes=(doc,name)=>Array.from(doc.getElementsByTagNameNS("*",name));
  const first=(doc,name)=>nodes(doc,name)[0];
  const val=(doc,name)=>first(doc,name)?.textContent?.trim() || "";
  function xml(raw) {
    const parser=new DOMParser();
    let doc=parser.parseFromString(raw,"application/xml");
    if(first(doc,"parsererror")) {
      const box=el("textarea");
      const fixed=raw.replace(/&([a-zA-Z][a-zA-Z0-9]+);/g,(m,t)=>{
        if(["amp","lt","gt","quot","apos"].includes(t)) return m;
        box.innerHTML=m;
        return Array.from(box.value).map(c=>"&#"+c.codePointAt(0)+";").join("");
      }).replace(/&(?!#\d+;|#x[\da-f]+;|amp;|lt;|gt;|quot;|apos;)/gi,"&amp;");
      doc=parser.parseFromString(fixed,"application/xml");
    }
    if(first(doc,"parsererror")) throw new Error(T("Invalid or unsupported EPUB markup."));
    return doc;
  }
  async function zipSource(r) {
    const values=new Set([r.epubBlob,r.epubData,r.arrayBuffer,r.data,r.buffer,r.fileData,r.file,r.blob,r.epub,r.bytes,r.content,r.base64,...Object.values(r)]);
    for(let v of values) {
      if (v instanceof Blob) {
        if(v.type.startsWith("image/")) continue;
        v=await v.arrayBuffer();
      }
      if(v instanceof ArrayBuffer || ArrayBuffer.isView(v)) {
        const a=v instanceof ArrayBuffer ? new Uint8Array(v) : new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
        if(a[0]===80 && a[1]===75) return a;
      }
      if (Array.isArray(v) && v[0]===80 && v[1]===75) return Uint8Array.from(v);
      if(typeof v==="string" && /^(?:data:[^,]+,)?UEsD/.test(v)) return Uint8Array.from(atob(v.split(",").pop()),c=>c.charCodeAt(0));
    }
    throw new Error(T("No EPUB archive in this record. Import the original EPUB file."));
  }
  function rasterType(path) {
    return ({jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",gif:"image/gif",webp:"image/webp",avif:"image/avif"})[lower(path).split(".").pop()];
  }
  async function unpack(record,full=true) {
    if(!window.JSZip) throw new Error(T("Place jszip.min.js beside main.js to read EPUB files."));
    const zip=await window.JSZip.loadAsync(await zipSource(record));
    let used=0;
    const files=new Map(Object.keys(zip.files).map(path=>[lower(path),path]));
    async function get(path,asImage=false) {
      const f=zip.file(path) || zip.file(files.get(lower(path)) || "");
      if(!f) return null;
      const size=f._data?.uncompressedSize || 0;
      if(size>32*1024*1024 || (used+=size)>320*1024*1024) throw new Error(T("EPUB resources are too large to open safely."));
      return asImage ? new Blob([await f.async("uint8array")],{type:rasterType(path)}) : xml(await f.async("string"));
    }
    const container=await get("META-INF/container.xml");
    const path=container && first(container,"rootfile")?.getAttribute("full-path");
    const opf=path && await get(path);
    if(!opf) throw new Error(T("EPUB package file is missing."));
    const title=val(opf,"title") || record.title || T("Untitled");
    const author=nodes(opf,"creator").map(n=>n.textContent.trim()).filter(Boolean).join(", ") || record.author || "Unknown author";
    const manifest=new Map(nodes(opf,"item").map(n=>[n.getAttribute("id"),{
      path:pathOf(path,n.getAttribute("href")), type:n.getAttribute("media-type"), props:(n.getAttribute("properties")||"").split(/\s+/)
    }]));
    const items=Array.from(manifest.values());
    const refs=nodes(opf,"itemref").map(n=>manifest.get(n.getAttribute("idref"))).filter(Boolean);
    const meta=nodes(opf,"meta").find(n=>n.getAttribute("name")==="cover");
    const guide=nodes(opf,"reference").find(n=>n.getAttribute("type")==="cover");
    const coverItem=items.find(v=>v.props.includes("cover-image")) || manifest.get(meta?.getAttribute("content")) ||
      items.find(v=>rasterType(v.path) && /cover/i.test(v.path));
    const imagePath=(node,base)=>pathOf(base,node.getAttribute("src") || node.getAttribute("href") || node.getAttribute("xlink:href"));
    let coverPath=coverItem?.path || pathOf(path,guide?.getAttribute("href")) || refs[0]?.path;
    let cover=null;
    if (coverPath && (record.originalCover===undefined || !full)) {
      try {
        if(!rasterType(coverPath)) {
          const page=await get(coverPath);
          const img=page && (first(page,"img") || first(page,"image"));
          coverPath=img?imagePath(img,coverPath):"";
        }
        if(rasterType(coverPath)) cover=await get(coverPath,true);
      } catch { /* A missing jacket should not prevent reading. */ }
    }
    if(!full) return {title,author,cover};
    const nav=items.find(i=>i.props.includes("nav")) || items.find(i=>i.type==="application/x-dtbncx+xml");
    const labels=new Map();
    if(nav) {
      try {
        const doc=await get(nav.path);
        const toc=nodes(doc,"nav").find(n=>/toc/.test(n.getAttribute("epub:type")||n.getAttribute("role"))) || doc;
        for(const link of nodes(toc,nav.props.includes("nav")?"a":"content")) {
          const href=link.getAttribute("href")||link.getAttribute("src");
          const label=link.localName==="a"?link.textContent:val(link.parentNode,"text");
          const target=pathOf(nav.path,href);
          if(target && !labels.has(target) && label?.trim()) labels.set(target,label.trim());
        }
      } catch { /* Fall back to chapter headings. */ }
    }
    const blocks=[], chapters=[], images=new Map();
    let offset=0, words=0, skipped=0;
    function add(block) {
      block.start=offset;
      offset+=block.text.length+1;
      words+=countWords(block.text);
      blocks.push(block);
    }
    for(const item of refs) {
      const begin=blocks.length;
      let doc;
      try { doc=await get(item.path); }
      catch(e) { if(e.message===T("EPUB resources are too large to open safely.")) throw e; skipped++; continue; }
      if(!doc) { skipped++; continue; }
      if (item.props.includes("nav") && refs.length>1) continue;
      const body=first(doc,"body") || doc.documentElement;
      for(const block of extractBlocks(body,item.path,imagePath)) {
        if(block.image) {
          if(!rasterType(block.image)) continue;
          if(!images.has(block.image)) images.set(block.image,await get(block.image,true));
          if(!images.get(block.image)) continue;
        }
        add(block);
      }
      if(blocks.length>begin) {
        const label=labels.get(item.path) || val(doc,"h1") || val(doc,"h2") || val(doc,"title") || T("Section ")+(chapters.length+1);
        chapters.push({title:label,offset:blocks[begin].start});
        blocks[begin].section=true;
      }
      if (chapters.length%12===0) await wait(0);
    }
    if(!blocks.length) throw new Error(T("No readable content. Use a DRM-free, reflowable EPUB."));
    return {title,author,cover,blocks,chapters,images,words,skipped};
  }
  function extractBlocks(root,base,imagePath) {
    const result=[];
    let runs=[],tag="p";
    function flush() {
      if(runs.length) {
        runs[0].value=runs[0].value.trimStart();
        runs[runs.length-1].value=runs.at(-1).value.trimEnd();
        const text=runs.map(r=>r.value).join("");
        if(text.trim()) result.push({tag,text,runs});
      }
      runs=[];
    }
    function visit(n,style=0) {
      if(n.nodeType===3 || n.nodeType===4) {
        let value=n.nodeValue.replace(/[\t\r\n ]+/g," ");
        if(!runs.length || runs.at(-1).value.endsWith(" ")) value=value.trimStart();
        if(value) runs.push({value,style});
        return;
      }
      if(n.nodeType!==1) return;
      const name=n.localName.toLowerCase();
      if(/^(script|style|link|iframe|audio|video|object|form|head|noscript|template)$/.test(name) || n.hasAttribute("hidden")) return;
      if(name==="img" || name==="image") {
        flush();
        result.push({tag:"figure",image:imagePath(n,base),text:"",alt:n.getAttribute("alt")||""});
        return;
      }
      if(name==="br") { flush(); return; }
      const block=/^(p|h[1-6]|div|section|article|li|blockquote|pre|tr|figcaption|aside|header|footer|dt|dd)$/.test(name);
      const prev=tag;
      if(block) { flush(); tag=/^h[1-6]$/.test(name)?name:"p"; }
      if(["em","i","cite"].includes(name)) style|=1;
      if(["strong","b"].includes(name)) style|=2;
      if(["sup","sub"].includes(name)) style|=name==="sup"?4:8;
      if(name==="td" || name==="th") runs.push({value:" ",style});
      for(const child of n.childNodes) visit(child,style);
      if(block) { flush(); tag=prev; }
    }
    visit(root); flush();
    return result;
  }
  on("epub-upload","change",e=>{
    const files=Array.from(e.target.files); e.target.value="";
    if(!files.length) return;
    task(T("Importing books…"),async()=>{
      const errors=[];
      let added=0, duplicates=0;
      for(const file of files) {
        try {
          text("loading-text",T("Importing ")+file.name);
          if(file.size>180*1024*1024) throw new Error(T("EPUB exceeds 180 MB."));
          const raw=await file.arrayBuffer();
          const fingerprint=crypto.subtle ? Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),x=>x.toString(16).padStart(2,"0")).join("") : file.name+"-"+file.size+"-"+file.lastModified;
          if(books.some(b=>b.fingerprint===fingerprint)) { duplicates++; continue; }
          const r={id:uid(),title:file.name.replace(/\.epub$/i,""),epubBlob:file,addedAt:Date.now(),fingerprint};
          const data=await unpack({...r,epubBlob:raw});
          r.title=data.title; r.author=data.author; r.wordCount=data.words;
          r.originalCover=r.coverDataUrl="";
          if(data.cover) {
            try {
              const img=await imageData(data.cover);
              r.originalCover=r.coverDataUrl=img.url;
              r.spineColors=img.spine;
            } catch { /* The typeset cover remains available. */ }
          }
          const previous=matchArchive(r);
          if(previous) r.id=previous.id;
          await putBook(r);
          if(previous && write("book_"+r.id,previous.data)) {
            archive=archive.filter(a=>a!==previous);write("acorn_archive",archive);
          }
          books.push(summary(r)); added++;
        } catch(ex) { errors.push(file.name+" — "+ex.message); }
      }
      filter="all"; $("library-author").value="";
      navigate("library");
      const report=[added+T(" imported"),duplicates?duplicates+T(" already in library"):"",...errors].filter(Boolean);
      if(errors.length) console.warn(errors);
      toast(report.slice(0,3).join(" · "));
    });
  });

  // Reader locations are character offsets, independent of window size and type.
  let reader=null, reflowTimer, selection=null;
  const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function applyType() {
    const css=document.documentElement.style;
    type.fontSize=clamp(Number(type.fontSize)||17,13,34);
    $("font-family").value=type.fontFamily;
    if(!$("font-family").value) $("font-family").selectedIndex=0;
    type.fontFamily=$("font-family").value;
    $("bg-color").value=type.bg; $("text-color").value=type.ink;
    css.setProperty("--paper-bg",type.bg); css.setProperty("--ink-color",type.ink);
    css.setProperty("--font-size",type.fontSize+"px"); css.setProperty("--font-family",type.fontFamily);
    text("font-size-label",type.fontSize+" px");
    $("font-dec").disabled=type.fontSize<=13; $("font-inc").disabled=type.fontSize>=34;
  }
  function changeType(patch, layout=true) {
    Object.assign(type,patch); applyType(); write("reader_prefs",type);
    if(layout && reader) scheduleReflow();
  }
  click("appearance-btn",()=>$("reader-appearance-controls").showModal());
  click("font-dec",()=>changeType({fontSize:type.fontSize-1}));
  click("font-inc",()=>changeType({fontSize:type.fontSize+1}));
  click("reset-appearance",()=>changeType(defaultType));
  on("font-family","change",e=>changeType({fontFamily:e.target.value}));
  on("bg-color","input",e=>changeType({bg:e.target.value},false));
  on("text-color","input",e=>changeType({ink:e.target.value},false));

  function fragment(block,from,to,r,marks=[]) {
    const node=el(block.tag);
    node.dataset.offset=block.start+from;
    node.dir="auto";
    if(block.image) {
      const img=el("img");
      img.alt=block.alt; img.src=r.urls.get(block.image);
      Object.assign(node.style,{height:"100%",display:"grid",placeItems:"center",gridTemplateRows:"minmax(0,1fr)"});
      img.style.objectFit="contain"; img.style.height="100%"; img.style.width="100%";
      node.append(img);
      return node;
    }
    let pos=0;
    for (const run of block.runs) {
      const lo=Math.max(pos,from), hi=Math.min(pos+run.value.length,to);
      pos+=run.value.length;
      if(hi<=lo) continue;
      const cut=new Set([lo,hi]);
      for(const h of marks) for(const edge of [h.start,h.end]) {
        const n=edge-block.start;
        if(n>lo && n<hi) cut.add(n);
      }
      const edges=[...cut].sort((a,b)=>a-b);
      for(let i=1;i<edges.length;i++) {
        const start=block.start+edges[i-1];
        const h=marks.find(h=>h.start<=start && h.end>start);
        const span=el(h?"mark":"span",block.text.slice(edges[i-1],edges[i]));
        if(h) span.style.setProperty("--highlight-color",h.color);
        if(run.style&1) span.style.fontStyle="italic";
        if(run.style&2) span.style.fontWeight="bold";
        if(run.style&12) { span.style.verticalAlign=run.style&4?"super":"sub"; span.style.fontSize=".75em"; }
        node.append(span);
      }
      if(pos>=to) break;
    }
    return node;
  }
  function pageBox(width,height) {
    const p=el("div",null,"page");
    p.style.width=width+"px"; p.style.height=height+"px";
    p.append(el("div",null,"page-content"));
    return p;
  }
  // Measure in the same DOM and with the same styles as the visible pages.
  // Store only break offsets. Rebuild each page against the current EPUB and marks.
  const layoutPrefix="acorn.layout.3.";
  function restoreBreaks(blocks,breaks) {
    let index=0, offset=0;
    const pages=breaks.map(row=>{
      const chunks=row.map(([i,from,to])=>{
        while(index<blocks.length && !blocks[index].image && !blocks[index].text.length) index++;
        const block=blocks[index];
        if(!block || i!==index || from!==offset || !Number.isInteger(to) ||
           (block.image ? to!==0 : to<=from || to>block.text.length)) throw Error("Invalid break");
        if(block.image || to===block.text.length) { index++; offset=0; }
        else offset=to;
        return {block,from,to};
      });
      return {start:chunks[0].block.start+chunks[0].from,chunks};
    });
    while(index<blocks.length && !blocks[index].image && !blocks[index].text.length) index++;
    if(index!==blocks.length) throw Error("Incomplete layout");
    return pages;
  }
  async function paginate(r,width,height,version) {
    const blocks=r.data.blocks;
    const key=layoutPrefix+JSON.stringify([r.book.fingerprint||r.book.id,blocks.length,
      width,height,window.innerWidth,window.innerHeight,window.devicePixelRatio,type.fontSize,type.fontFamily]);
    try {
      const saved=sessionStorage.getItem(key);
      if(saved) return restoreBreaks(blocks,JSON.parse(saved));
    } catch { /* Missing storage or invalid breaks: measure again. */ }
    const pages=await measurePages(r,width,height,version);
    if(pages?.length && r.version===version) {
      try {
        const ids=new Map(blocks.map((b,i)=>[b,i]));
        const data=JSON.stringify(pages.map(p=>p.chunks.map(c=>[ids.get(c.block),c.from,c.to])));
        if(data.length<500000) {
          const old=Object.keys(sessionStorage).filter(k=>k.startsWith(layoutPrefix) && k!==key);
          while(old.length>=6) sessionStorage.removeItem(old.shift());
          sessionStorage.setItem(key,data);
        }
      } catch { /* Storage is optional. */ }
    }
    return pages;
  }
  async function measurePages(r,width,height,version) {
    const box=pageBox(width,height), body=box.firstElementChild;
    Object.assign(box.style,{position:"fixed",left:"-20000px",top:"0",visibility:"hidden",pointerEvents:"none"});
    document.body.append(box);
    const pages=[];
    let chunks=[], tick=performance.now();
    function commit() {
      if(!chunks.length) return;
      pages.push({start:chunks[0].block.start+chunks[0].from,chunks});
      chunks=[]; body.replaceChildren();
    }
    const fits=()=>body.scrollHeight<=body.clientHeight+1;
    try {
      if(body.clientHeight<70 || body.clientWidth<60) throw new Error(T("Enlarge the reader window to fit the page."));
      for (const block of r.data.blocks) {
        if(block.section || block.image) commit();
        if(block.image) {
          chunks.push({block,from:0,to:0}); commit(); continue;
        }
        let from=0;
        while(from<block.text.length) {
          if(performance.now()-tick>30) {
            await wait(0);
            if(reader!==r || r.version!==version) return null;
            tick=performance.now();
          }
          const end=Math.min(block.text.length,from+10000);
          let to=end;
          const test=n=>{
            const part=fragment(block,from,n,r);
            body.append(part);
            const ok=fits();
            part.remove();
            return ok;
          };
          if(!test(end)) {
            let lo=from, hi=end;
            while(hi-lo>1) {
              const mid=(lo+hi)>>1;
              if(test(mid)) lo=mid; else hi=mid;
            }
            to=lo;
            if(to===from || (chunks.length && (to-from<18 || block.tag!=="p"))) {
              if(chunks.length) { commit(); continue; }
              to=Math.max(from+1,to);
            }
            const space=block.text.lastIndexOf(" ",to-1);
            if(space>from && space>to-100) to=space+1;
            if(to>from+1 && /[\uD800-\uDBFF]/.test(block.text[to-1])) to--;
          }
          const chunk={block,from,to};
          chunks.push(chunk);
          body.append(fragment(block,from,to,r));
          from=to;
          if(from<block.text.length) commit();
        }
      }
      commit();
      return pages;
    } finally { box.remove(); }
  }
  function pageAt(pages,offset) {
    let a=0,b=pages.length;
    while(a+1<b) {
      const m=(a+b)>>1;
      if(pages[m].start<=offset) a=m; else b=m;
    }
    return a;
  }
  const pageOf=(r,item)=> Number.isFinite(item?.offset ?? item?.start)
    ? pageAt(r.pages,item.offset ?? item.start)
    : clamp(Number(item?.page ?? item)||0,0,r.pages.length-1);
  function paintPage(r,i) {
    const p=r.nodes[i], data=r.pages[i];
    if(!data) return;
    const content=p.firstElementChild;
    const marks=state(r.book).highlights.filter(h=>h.start!=null && h.end>data.start && h.start<(r.pages[i+1]?.start??Infinity));
    content.replaceChildren(...data.chunks.map(c=>fragment(c.block,c.from,c.to,r,marks)));
    if(!p.lastElementChild.classList.contains("page-footer")) p.append(el("div",i+1,"page-footer"));
  }
  function updatePosition(r,i) {
    if(reader!==r || !r.pages.length) return;
    const n=r.pages.length;
    i=clamp(Math.floor(i/r.step)*r.step,0,n-1);
    r.index=i;
    const end=Math.min(n,i+r.step), s=state(r.book);
    const board=$("hardcover-board");
    const last=Math.floor((n-1)/r.step)*r.step;
    const fraction=last ? i/last : .5;
    const thickness=r.width*r.step<620 ? 6 : 11;
    board.dataset.layout=r.step===1 ? "single" : "spread";
    board.style.setProperty("--left-stack",(2+fraction*thickness)+"px");
    board.style.setProperty("--right-stack",(2+(1-fraction)*thickness)+"px");
    s.lastPage=i; s.totalPages=n; s.offset=r.pages[i].start;
    s.lastVisiblePage=end;
    if(!r.initializing && i>0 && end===n) s.status="read";
    saveState(r.book);
    const range=end>i+1?(i+1)+"–"+end:i+1;
    text("page-indicator",T("Page ")+range+T(" of ")+n);
    text("percent-indicator",Math.round(end/n*100)+"%");
    $("page-scrubber").max=n-1; $("page-scrubber").value=end===n?n-1:i;
    $("prev-btn").disabled=i===0; $("next-btn").disabled=end===n;
    pressed($("bookmark-btn"),s.bookmarks.some(k=>pageOf(r,k)>=i && pageOf(r,k)<end));
    if(!r.flip) {
      r.host.replaceChildren(...r.nodes.slice(i,i+r.step));
    }
    clearSelection();
  }
  function disposeFlip(r) {
    if(edgeDrag?.r===r) edgeDrag=null;
    cancelFold(r);
    const old=r.flip; r.flip=null; document.body.classList.remove("is-flipping");
    try { old?.destroy(); } catch {}
    r.host?.remove();
  }
  function present(r,index) {
    disposeFlip(r);
    const host=r.host=el("div");
    $("book-wrapper").replaceChildren(host);
    Object.assign(host.style,{width:r.width*r.step+"px",height:r.height+"px",margin:"auto"});
    r.nodes=r.pages.map(()=>pageBox(r.width,r.height));
    r.nodes.forEach((p,i)=>{ p.classList.add(r.step===2 && i%2===0?"--left":"--right"); paintPage(r,i); });
    if (r.step===2 && r.nodes.length%2) r.nodes.push(pageBox(r.width,r.height));
    index=Math.floor(index/r.step)*r.step;
    if (r.step===2 && window.St?.PageFlip && !reduced()) {
      try {
        host.append(...r.nodes);
        const f=r.flip=new window.St.PageFlip(host,{
          width:r.width,height:r.height,size:"fixed",startPage:index,showCover:false,
          autoSize:false,usePortrait:false,useMouseEvents:false,showPageCorners:false,drawShadow:true,
          mobileScrollSupport:false,flippingTime:815,maxShadowOpacity:0.12,clickEventForward:true,disableFlipByClick:true
        });
        f.loadFromHTML(r.nodes);
        f.on("changeState",e=>document.body.classList.toggle("is-flipping",e.data==="flipping" || e.data==="user_fold"));
        f.on("flip",e=>{ if(reader===r && r.flip===f) updatePosition(r,Number(e.data)); });
      } catch(e) {
        console.warn("Using local paper folds",e);
        disposeFlip(r);
        r.host=el("div"); $("book-wrapper").replaceChildren(r.host);
      }
    }
    if(!r.flip) {
      Object.assign(r.host.style,{display:"flex",justifyContent:"center",height:"100%",position:"relative",overflow:"hidden"});
      for (const p of r.nodes) { p.classList.remove("stf__item"); p.style.cssText="width:"+r.width+"px;height:"+r.height+"px;flex:none"; }
    }
    updatePosition(r,index);
  }
  async function layoutReader(r,target) {
    const version=++r.version;
    r.measuring=true;
    try {
      await document.fonts?.ready;
      if(reader!==r) return;
      const board=$("hardcover-board"), step=board.clientWidth>=620?2:1;
      const width=Math.floor(board.clientWidth/step), height=board.clientHeight;
      const pages=await paginate(r,width,height,version);
      if(!pages || reader!==r || r.version!==version) return;
      Object.assign(r,{step,width,height,pages});
      const s=state(r.book);
      const index=pageOf(r,target??{offset:s.offset,page:s.lastPage});
      for(const h of s.highlights) if(Number.isFinite(h.start)) h.page=pageAt(pages,h.start);
      r.initializing=true;
      present(r,index);
      r.initializing=false;
    } finally { if(r.version===version) r.measuring=false; }
  }
  function scheduleReflow() {
    clearTimeout(reflowTimer);
    reflowTimer=setTimeout(()=>{
      const r=reader;
      if(r && !busy) layoutReader(r,{offset:state(r.book).offset}).catch(problem);
    },260);
  }
  window.addEventListener("resize",scheduleReflow);
  async function openBook(b,target) {
    if (busy) return;
    const back=view==="reader" ? reader.back : view;
    all("dialog[open]").forEach(d=>d.close());
    if(reader && reader.book===b) { if(target!=null) jump(pageOf(reader,target)); return; }
    await task(T("Opening ")+b.title+"…",async()=>{
      const record=await fetchBook(b.id);
      if(!record) throw new Error(T("This book was removed."));
      const data=await unpack(record);
      if(reader) stopReader();
      const r=reader={book:b,back,data,index:0,pages:[],version:0,urls:new Map(),step:1};
      try {
        for(const [path,blob] of data.images) if(blob) r.urls.set(path,URL.createObjectURL(blob));
        navigate("reader");
        text("reader-return",back==="journal"?T("Journals"):T(cap(back))); text("book-title",b.title);
        text("loading-text",T("Laying out pages…"));
        await layoutReader(r,target);
        const s=state(b);
        if(s.status==="want") s.status="reading";
        s.lastOpened=Date.now();
        saveState(b);
        featured=b;
        if(data.skipped) toast(data.skipped+T(" unreadable EPUB sections were skipped."));
      } catch(e) { navigate(back); throw e; }
    });
  }
  function stopReader() {
    if(!reader) return;
    const r=reader; reader=null;
    clearTimeout(reflowTimer); clearSelection(); disposeFlip(r);
    for(const src of r.urls.values()) URL.revokeObjectURL(src);
    $("book-wrapper").replaceChildren();
    saveLog();
  }
  function jump(index,animate=false) {
    const r=reader;
    if(!r?.pages.length || r.measuring) return;
    const i=clamp(Math.floor(index/r.step)*r.step,0,r.pages.length-1);
    if(r.motion || edgeDrag) return;
    if(!r.flip && animate && !reduced() && i!==r.index) {
      beginFold(r,i>r.index?1:-1);
      finishFold(r,true);
      return;
    }
    if(r.flip) {
      if(animate && i!==r.index) {
        if(r.flip.getState?.() && r.flip.getState()!=="read") return;
        if(i>r.index) r.flip.flipNext(); else r.flip.flipPrev();
        return;
      }
      r.flip.turnToPage(i);
    }
    updatePosition(r,i);
  }
  function turn(dir) {
    if(!reader || (dir<0?$("prev-btn"):$("next-btn")).disabled) return;
    jump(reader.index+reader.step*dir,true);
  }
  click("reader-back-btn",()=>navigate(reader.back));
  click("next-btn",()=>turn(1)); click("prev-btn",()=>turn(-1));
  on("page-scrubber","input",e=>jump(Number(e.target.value)));
  // The two narrow page margins are the only pointer targets for folding.
  // Text never shares a pointer handler with the page-turn engine.
  let edgeDrag=null;
  function localPoint(r,e) {
    const box=r.host.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  for(const edge of all(".turn-edge")) {
    const dir=Number(edge.dataset.dir);
    edge.onpointerdown=e=>{
      const r=reader;
      if(!r || !e.isPrimary || e.button!==0 || r.measuring || r.motion ||
        (dir<0?$("prev-btn"):$("next-btn")).disabled) return;
      if(r.flip && r.flip.getState?.()!=="read") return;
      e.preventDefault(); clearSelection();
      const p=localPoint(r,e);
      edgeDrag={r,id:e.pointerId,p,dir,moved:false};
      edge.setPointerCapture(e.pointerId);
    };
    edge.onpointermove=e=>{
      const d=edgeDrag;
      if(!d || d.id!==e.pointerId || reader!==d.r) return;
      const r=d.r, p=localPoint(r,e);
      const dx=dir*(d.p.x-p.x);
      if(!d.moved && dx<6) return;
      if(!d.moved && r.flip) r.flip.startUserTouch(d.p);
      d.moved=true;
      if(r.flip) r.flip.userMove(p,true);
      else if(!reduced()) {
        if(!r.motion) beginFold(r,dir,d.p.y<r.height/2);
        if(r.motion) drawFold(r,clamp(dx/(r.width*r.step),0,.99));
      }
    };
    function release(e) {
      const d=edgeDrag;
      if(!d || d.id!==e.pointerId) return;
      edgeDrag=null;
      const r=d.r;
      if(reader!==r) return;
      const p=localPoint(r,e), cancel=e.type!=="pointerup";
      if(d.moved && r.flip) r.flip.userStop(cancel?d.p:p);
      else if(r.motion) finishFold(r,!cancel && r.motion.t>.16);
      else if(!cancel && (!d.moved || dir*(d.p.x-p.x)>35)) turn(dir);
    }
    edge.onpointerup=edge.onpointercancel=edge.onlostpointercapture=release;
  }

  // Standalone fallback for builds without StPageFlip. Intersect the sheet with
  // the crease, then reflect its reverse side around the perpendicular bisector.
  function cutPaper(w,h,nx,ny,c,sign) {
    const corners=[[0,0],[w,0],[w,h],[0,h]], result=[];
    const dist=([x,y])=>sign*(nx*x+ny*y-c);
    corners.forEach((a,i)=>{
      const b=corners[(i+1)%4], u=dist(a),v=dist(b);
      if(u>=0) result.push(a);
      if((u>=0)!==(v>=0)) result.push(a.map((k,j)=>k+(b[j]-k)*u/(u-v)));
    });
    return result;
  }
  function beginFold(r,dir,top=false) {
    const next=r.index+dir*r.step;
    if(next<0 || next>=r.pages.length) return;
    const source=r.step===2 && dir>0?1:0, target=next+source;
    const front=r.nodes[r.index+source],under=r.nodes[target];
    const back=r.step===2?r.nodes[next+1-source]:pageBox(r.width,r.height);
    const layer=el("div",null,"paper-fold");
    const faces=el("div",null,"paper-back");
    faces.append(back); layer.append(under,front,faces);
    const x=source*r.width;
    for(const page of [front,under]) Object.assign(page.style,{position:"absolute",top:"0",left:x+"px"});
    const opposite=r.step===2?r.nodes[r.index+1-source]:null;
    if(opposite) Object.assign(opposite.style,{position:"absolute",left:(1-source)*r.width+"px"});
    r.host.append(layer);
    document.body.classList.add("is-flipping");
    r.motion={dir,next,top,layer,front,under,opposite,back,faces,x,t:0};
    drawFold(r,0);
  }
  function drawFold(r,t) {
    const m=r.motion,w=r.width,h=r.height;
    m.t=t;
    const dx=m.dir*Math.max(.01,2*w*t),dy=(m.top?-1:1)*Math.min(h*.16,w*.24)*Math.sin(Math.PI*t);
    const len=Math.hypot(dx,dy), nx=dx/len, ny=dy/len;
    const c=nx*(m.dir===1?w:0)+ny*(m.top?0:h)-len/2;
    const polygon=(points,reverse)=>points.length<3?"inset(100%)":"polygon("+points.map(([x,y])=>(reverse?w-x:x)+"px "+y+"px").join(",")+")";
    m.front.style.clipPath=polygon(cutPaper(w,h,nx,ny,c,-1),false);
    m.back.style.clipPath=polygon(cutPaper(w,h,nx,ny,c,1),true);
    const a=1-2*nx*nx,b=-2*nx*ny,d=1-2*ny*ny;
    m.back.style.transformOrigin="0 0";
    m.back.style.transform="matrix("+[-a,-b,b,d,m.x+w*a+2*c*nx,w*b+2*c*ny].join(",")+")";
  }
  function cancelFold(r) {
    const m=r.motion;
    if(!m) return;
    cancelAnimationFrame(m.frame);
    for(const n of [m.under,m.opposite,m.front,m.back]) if(n) {
      for(const k of ["position","top","left","clipPath","transform","transformOrigin"]) n.style[k]="";
    }
    m.layer.remove(); r.motion=null;
    document.body.classList.remove("is-flipping");
  }
  function finishFold(r,commit) {
    const m=r.motion;
    if(!m) return;
    const from=m.t, to=commit?1:0, start=performance.now();
    function frame(time) {
      if(m!==r.motion || reader!==r) return;
      const k=clamp((time-start)/(170+540*Math.abs(to-from)),0,1);
      drawFold(r,from+(to-from)*(.5-.5*Math.cos(Math.PI*k)));
      if(k<1) m.frame=requestAnimationFrame(frame);
      else { cancelFold(r); updatePosition(r,commit?m.next:r.index); }
    }
    m.frame=requestAnimationFrame(frame);
  }
  click("chapters-btn",()=>{
    const r=reader;
    $("chapters-list").replaceChildren(...r.data.chapters.map(c=>{
      const row=el("li");
      const n=button(c.title,()=>{ $("chapters-drawer").close(); jump(pageOf(r,c)); });
      n.append(el("small",T("Page ")+(pageOf(r,c)+1)));
      row.append(n);
      return row;
    }));
    $("chapters-drawer").showModal();
  });
  click("bookmark-btn",()=>{
    const r=reader, s=state(r.book);
    const i=s.bookmarks.findIndex(k=>pageOf(r,k)>=r.index && pageOf(r,k)<r.index+r.step);
    if(i>=0) s.bookmarks.splice(i,1);
    else s.bookmarks.push({page:r.index,offset:r.pages[r.index].start});
    updatePosition(r,r.index);
  });
  function clearSelection() {
    selection=null; show("highlight-popover",false);
    getSelection()?.removeAllRanges();
  }
  function endpoint(node,at) {
    const p=(node.nodeType===1?node:node.parentElement)?.closest("[data-offset]");
    if(!p) return null;
    const range=document.createRange();
    range.selectNodeContents(p);
    range.setEnd(node,at);
    return Number(p.dataset.offset)+range.toString().length;
  }
  function inspectSelection() {
    if(!reader || edgeDrag || reader.motion || document.querySelector("dialog[open]")) return;
    const s=getSelection();
    selection=null; show("highlight-popover",false);
    if(!s.rangeCount || s.isCollapsed || !s.toString().trim()) return;
    const range=s.getRangeAt(0);
    if(!$("book-wrapper").contains(range.commonAncestorContainer)) return;
    const start=endpoint(range.startContainer,range.startOffset), end=endpoint(range.endContainer,range.endOffset);
    if(start==null || end==null || end<=start) return;
    selection={start,end,text:s.toString().trim(),page:pageAt(reader.pages,start)};
    const rect=range.getBoundingClientRect(), p=$("highlight-popover");
    p.hidden=false;
    p.style.left=clamp(rect.left+(rect.width-p.offsetWidth)/2,8,innerWidth-p.offsetWidth-8)+"px";
    p.style.top=clamp(rect.top>65?rect.top-p.offsetHeight-8:rect.bottom+8,8,innerHeight-p.offsetHeight-8)+"px";
  }
  document.addEventListener("selectionchange",inspectSelection);
  on("highlight-popover","mousedown",e=>e.preventDefault());
  for(const n of all(".swatch")) n.onclick=()=>{
    if(!selection || !reader) return;
    const r=reader;
    state(r.book).highlights.push({...selection,color:n.dataset.color,id:uid()});
    saveState(r.book);
    for(let i=selection.page;i<=pageAt(r.pages,selection.end);i++) paintPage(r,i);
    clearSelection();
  };
  function quote(b,h) {
    const item=clone("quote");
    item.style.setProperty("--highlight-color",h.color || "#f0de80");
    part(item,"quote").textContent=h.text;
    const jumpBtn=part(item,"location");
    jumpBtn.textContent=T("Page ")+(Number(h.page||0)+1);
    jumpBtn.onclick=()=>openBook(b,h);
    item.querySelector('[data-action="remove-highlight"]').onclick=async()=>{
      if(!await ask(T("Remove highlight?"),h.text.slice(0,150))) return;
      const s=state(b);
      s.highlights=s.highlights.filter(x=>x!==h);
      saveState(b);
      if(reader) {
        reader.nodes.forEach((_,i)=>{ if(reader.pages[i] && i>=pageOf(reader,h) && i<=pageAt(reader.pages,h.end??h.start??0)) paintPage(reader,i); });
        annotations();
      } else journal();
    };
    return item;
  }
  function annotations() {
    const r=reader,s=state(r.book);
    const marks=s.bookmarks.map(k=>{
      const row=el("li",null,"split");
      row.append(button(T("Page ")+(pageOf(r,k)+1),()=>{ $("notes-drawer").close(); jump(pageOf(r,k)); }),
        button(T("Remove"),()=>{ s.bookmarks.splice(s.bookmarks.indexOf(k),1); updatePosition(r,r.index); annotations(); },"text-btn danger"));
      return row;
    });
    $("bookmarks-list").replaceChildren(...(marks.length?marks:[el("li",T("No bookmarks yet."),"muted")]));
    $("highlights-list").replaceChildren(...(s.highlights.length?s.highlights.map(h=>quote(r.book,h)):[el("li",T("Select text to highlight it."),"muted")]));
  }
  click("drawer-toggle",()=>{ annotations(); $("notes-drawer").showModal(); });
  function google(q) {
    const url="https://www.google.com/search?q="+encodeURIComponent(q);
    const open=window.__TAURI__?.opener?.openUrl;
    if(open) return open(url);
    window.open(url,"_blank","noopener,noreferrer");
  }
  click("google-btn",()=>{ if(selection) google(selection.text); });
  click("lookup-google-fallback",()=>google($("lookup-term").textContent));
  let lookupController;
  on("lookup-modal","close",()=>lookupController?.abort());
  click("define-btn",async()=>{
    if(!selection) return;
    const term=selection.text.trim().slice(0,100);
    clearSelection();
    text("lookup-term",term); text("lookup-body",T("Looking up…"));
    $("lookup-modal").showModal();
    const c=lookupController=new AbortController();
    try {
      const data=await request("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(term),c.signal);
      const lines=data.flatMap(x=>x.meanings).slice(0,5).map(m=>m.partOfSpeech+" — "+m.definitions[0].definition);
      if(!c.signal.aborted) text("lookup-body",lines.join("\n\n") || T("No definition found."));
    } catch { if(!c.signal.aborted) text("lookup-body",T("No English definition available. Check your connection or try Google.")); }
  });

  // Journal and workspace search. Existing numeric IDs and free-form fields survive edits.
  const entries={notes:read("workspace_notes",[]),essays:read("workspace_essays",[])};
  let section="notes", currentEntry=null, quoteBook=null;
  function saveEntries(key) { return write("workspace_"+key,entries[key]); }
  const paper=$("entry-body"), bar=$("writing-tools"), mini=$("quick-format");
  const tags=new Set("b i u s strong em strike span font br div p h1 h2 h3 ul ol li blockquote sub sup".split(" "));
  const properties=["fontSize","fontWeight","fontStyle","textDecoration","textDecorationLine","textAlign","backgroundColor"];
  // Only persist supported editor nodes. Never interpret pasted text as markup.
  function pack(node) {
    if(node.nodeType===3) return node.nodeValue;
    const styles={};
    for(const k of properties) if(node.style?.[k]) styles[k]=node.style[k];
    return [tags.has(node.localName)?node.localName:"span",styles,node.getAttribute?.("size"),Array.from(node.childNodes,pack)];
  }
  function unpackText(row) {
    if(typeof row==="string") return document.createTextNode(row);
    const [name,style,size,kids]=row;
    const node=el(tags.has(name)?name:"span");
    for(const k of properties) if(style[k]) node.style[k]=style[k];
    if(name==="font" && /^[1-7]$/.test(size)) node.setAttribute("size",size);
    node.append(...kids.map(unpackText));
    return node;
  }
  let savedRange=null;
  function loadWriting(n) {
    savedRange=null; mini.hidden=true;
    if(n.rich) paper.replaceChildren(...n.rich.map(unpackText));
    else paper.textContent=n.body||"";
    paper.scrollTop=0;
  }
  function colored() {
    return all("[style]",paper).filter(n=>n.style.backgroundColor && !["transparent","rgba(0, 0, 0, 0)"].includes(n.style.backgroundColor) && n.textContent.trim());
  }
  function applyCommand(cmd,value) {
    if(!currentEntry || section==="highlights") return;
    paper.focus({preventScroll:true});
    const sel=window.getSelection();
    if(savedRange && paper.contains(savedRange.commonAncestorContainer)) {
      sel.removeAllRanges(); sel.addRange(savedRange);
    }
    if(!sel.rangeCount || !paper.contains(sel.getRangeAt(0).commonAncestorContainer)) return;
    if(cmd==="hiliteColor" && sel.isCollapsed) return toast(T("Select text to highlight."));
    if(cmd==="hiliteColor") {
      if(!document.execCommand(cmd,false,value)) document.execCommand("backColor",false,value);
    } else document.execCommand(cmd,false,value||null);
    if(cmd==="removeFormat" && !sel.isCollapsed) document.execCommand("hiliteColor",false,"transparent");
    editEntry();
  }
  for(const b of all("button",bar)) {
    if(["bold","italic","strikeThrough","hiliteColor"].includes(b.dataset.cmd)) mini.append(b.cloneNode(true));
  }
  for(const root of [bar,mini]) {
    root.addEventListener("mousedown",e=>{if(e.target.closest("button")) e.preventDefault();});
    root.addEventListener("click",e=>{
      const b=e.target.closest("button");
      if(b) applyCommand(b.dataset.cmd,b.dataset.color);
    });
  }
  bar.addEventListener("change",e=>{
    if(e.target.value) applyCommand(e.target.dataset.cmd,e.target.value);
    e.target.selectedIndex=0;
  });
  paper.addEventListener("paste",e=>{
    e.preventDefault(); document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));
  });
  paper.addEventListener("drop",e=>e.preventDefault());
  document.addEventListener("selectionchange",()=>{
    mini.hidden=true;
    if(view!=="journal" || section==="highlights" || !currentEntry) return;
    const s=window.getSelection();
    if(!s.rangeCount || !paper.contains(s.getRangeAt(0).commonAncestorContainer)) return;
    savedRange=s.getRangeAt(0).cloneRange();
    if(s.isCollapsed || !s.toString().trim()) return;
    const rect=savedRange.getBoundingClientRect(), box=paper.getBoundingClientRect();
    if(rect.bottom<box.top || rect.top>box.bottom) return;
    mini.hidden=false;
    const anchor=paper.parentElement.getBoundingClientRect();
    mini.style.left=clamp(rect.left-anchor.left,0,Math.max(0,anchor.width-mini.offsetWidth))+"px";
    mini.style.top=(Math.max(rect.top,box.top)-anchor.top-mini.offsetHeight-5)+"px";
  });
  paper.addEventListener("scroll",()=>mini.hidden=true);
  function spread(on) {
    pressed($("entry-focus"),on); text("entry-focus",on?T("Collapse"):T("Expand"));
    $("journal-view").dataset.expanded=String(on);
  }
  spread(read("acorn_extended",false));
  let turning;
  function turnEntry(forward,change) {
    turning?.();
    if(view!=="journal" || reduced()) return change();
    const right=paper.closest(".journal-right"), left=$("entry-list").closest(".journal-index");
    if(!right?.animate || left.offsetTop!==right.offsetTop) return change();
    const spread=right.parentElement;
    function snapshot(page) {
      const face=page.cloneNode(true);
      face.inert=true; face.setAttribute("aria-hidden","true");
      const offsets=[];
      for(const node of all("[id]",face)) {
        const source=$(node.id);
        if(node.id==="quick-format") node.hidden=true;
        if(source.scrollTop) offsets.push([node,source.scrollTop]);
        node.classList.add("copy-"+node.id); node.removeAttribute("id");
      }
      Object.assign(face.style,{position:"absolute",left:page.offsetLeft+"px",top:page.offsetTop+"px",
        width:page.offsetWidth+"px",height:page.offsetHeight+"px",pointerEvents:"none",zIndex:4});
      face.classList.add("turn-copy");
      return {face,offsets};
    }
    const oldRight=snapshot(right),oldLeft=snapshot(left);
    change();
    // Each face uses the actual width of the page it lands on, even in 25/75 mode.
    const front=forward?oldRight:snapshot(right),back=forward?snapshot(left):oldLeft;
    const under=forward?oldLeft:oldRight;
    const sheets=[under,front,back];
    for(const {face,offsets} of sheets) {
      spread.append(face);
      for(const [node,y] of offsets) node.scrollTop=y;
    }
    under.face.style.zIndex=3;
    const animations=[];
    for(const [sheet,side] of [[front,1],[back,-1]]) {
      const page=sheet.face, reverse=side<0;
      page.style.transformOrigin=reverse?"right center":"left center";
      // Both faces retain the stationary leaf’s corner radii at every angle.
      const frames=[];
      for(let i=0;i<=32;i++) {
        const t=i/32,angle=90*(reverse?1-t:t),curl=Math.sin(Math.PI*t);
        frames.push({transform:"rotateY("+(-side*angle)+"deg) skewY("+(-side*curl*1.5)+"deg)",
          filter:"brightness("+(1-.13*angle/90)+")",boxShadow:(side*curl*14)+"px 4px "+(2+curl*20)+"px #241b132b"});
      }
      const first=forward!==reverse;
      const motion=page.animate(frames,{duration:340,delay:first?0:340,fill:"both",
        direction:forward?"normal":"reverse",easing:forward?(first?"ease-in":"ease-out"):(first?"ease-out":"ease-in")});
      animations.push(motion);
    }
    const clear=()=>{
      if(turning!==clear) return;
      turning=null;for(const a of animations) a.cancel();
      for(const s of sheets) s.face.remove();
    };
    turning=clear;
    Promise.all(animations.map(a=>a.finished)).then(clear,clear);
  }
  function journalQuote(g,h) {
    const row=el("li",null,"quote");
    row.style.setProperty("--highlight-color",h.color);
    const jump=button(T("Open passage"),()=>{
      switchJournal(g.key,g.b.id);
      const node=colored()[h.index];
      node?.scrollIntoView({block:"center"});
      if(node && !reduced()) node.animate([{opacity:.35},{opacity:1}],{duration:600});
    },"text-btn");
    row.append(el("blockquote",h.text),jump);
    return row;
  }

  function switchJournal(key,id=null) {
    if(view==="journal" && (key!==section || id!==null)) {
      return turnEntry(["notes","essays","highlights"].indexOf(key)>=["notes","essays","highlights"].indexOf(section),()=>openSection(key,id));
    }
    openSection(key,id);
  }
  function openSection(key,id) {
    section=key; currentEntry=null; quoteBook=null;
    
    $("journal-search").value="";
    if(key==="highlights") quoteBook=findBook(id);
    else currentEntry=entries[key].find(n=>n.id===id);
    navigate("journal");
  }
  function addEntry(key,body="") {
    const entry={id:uid(),title:"",body,bookId:"",bookTitle:"",createdAt:Date.now(),updatedAt:Date.now()};
    entries[key].unshift(entry);
    const saved=saveEntries(key);
    switchJournal(key,entry.id);
    if(!reduced()) paper.parentElement.animate([{opacity:.25},{opacity:1}],{duration:410});
    $("entry-title").focus();
    if(!saved) text("entry-save-state",T("Not saved"));
  }
  function matchEntry(entry,q) {
    return lower([entry.title,entry.body,entry.bookTitle].join(" ")).includes(q);
  }
  function indexItem(label,description,action,active=false) {
    const row=el("li"), btn=button(label,action);
    if(active) btn.setAttribute("aria-current","true");
    if(description) btn.append(el("small",description));
    row.append(btn);
    return row;
  }
  function entryIndex(list) {
    const top=$("entry-list").scrollTop;
    $("entry-list").replaceChildren(...list.map(n=>indexItem(n.title || T("Untitled"),
      (n.updatedAt ? new Date(n.updatedAt).toLocaleDateString(locale()) + " · " : "")+(n.bookTitle?n.bookTitle+" · ":"")+(n.body||"").slice(0,70),
      ()=>{if(n!==currentEntry) turnEntry(list.indexOf(n)>list.indexOf(currentEntry),()=>{currentEntry=n; journal();});},n===currentEntry)));
    $("entry-list").scrollTop=top;
  }
  function wordCount() {
    const count=countWords(paper.innerText??paper.textContent);
    text("entry-word-count",count.toLocaleString(locale())+(count===1?T(" word"):T(" words")));
  }
  function journal() {
    $("journal-view").dataset.kind=section;
    const isQuotes=section==="highlights", q=lower($("journal-search").value.trim());
    all("[data-tool]").forEach(n=>pressed(n,n.dataset.tool===section));
    show("new-entry",!isQuotes);
    text("new-entry-label",section==="notes"?T("New note"):T("New essay"));
    show("journal-highlights",isQuotes);
    text("journal-kind",T(cap(section)));
    text("journal-count","");
    text("journal-number","");
    text("journal-date",new Date().toLocaleDateString(locale(),{day:"numeric",month:"long",year:"numeric"}));
    text("start-label",section==="notes"?T("Start a note"):T("Start an essay"));
    show("start-page",!isQuotes && !q);
    $("entry-body").scrollTop=0;
    $("journal-highlights").scrollTop=0;
    show("entry-editor",false);
    text("journal-empty",q?T("No matches."):T("No entries yet."));
    if(isQuotes) {
      const groups=books.map(b=>({b,list:state(b).highlights.filter(h=>lower(b.title+" "+b.author+" "+h.text).includes(q))})).filter(g=>g.list.length);
      for(const b of archive) {
        const list=b.data.highlights.filter(h=>lower(b.title+" "+h.text).includes(q));
        if(list.length) groups.push({b,list,archived:true});
      }
      for(const key of ["notes","essays"]) for(const b of entries[key]) {
        const list=(b.passages||[]).filter(h=>lower((b.title||"")+" "+h.text).includes(q));
        if(list.length) groups.push({b,list,key});
      }
      const root=$("journal-highlights"); root.replaceChildren();
      text("journal-count",groups.length+(groups.length===1?T(" source"):T(" sources")));
      text("journal-date",T("Saved passages"));
      if(!groups.length) root.append(el("p",q?T("No matches"):T("Select a passage in a book to save it here."),"muted"));
      const list=$("entry-list"); list.replaceChildren();
      show("journal-empty",!groups.length);
      if(groups.length) {
        if(!groups.some(g=>g.b===quoteBook)) quoteBook=null;
        list.append(indexItem(T("All highlights"),"",()=>turnEntry(false,()=>{quoteBook=null; journal();}),!quoteBook));
      }
      for(const g of groups) {
        const label=(g.b.title||T("Untitled"))+(g.key?" · "+T(cap(g.key)):g.archived?T(" · Archived"):"");
        list.append(indexItem(label,String(g.list.length),()=>{turnEntry(groups.findIndex(x=>x.b===quoteBook)<groups.indexOf(g),()=>{quoteBook=g.b; journal();});},quoteBook===g.b));
        if(quoteBook && quoteBook!==g.b) continue;
        const ul=el("ul");
        ul.append(...g.list.map(h=>{
          if(g.key) return journalQuote(g,h);
          if(!g.archived) return quote(g.b,h);
          const li=el("li",null,"quote");li.append(el("blockquote",h.text),el("small",T("Reimport to open this passage")));return li;
        }));
        root.append(el("h3",label),ul);
      }
      return;
    }
    const list=entries[section].filter(n=>matchEntry(n,q));
    if(!list.includes(currentEntry)) currentEntry=list[0];
    entryIndex(list);
    text("journal-count",list.length+(list.length===1?T(" entry"):T(" entries")));
    if(currentEntry) {
      const stamp=currentEntry.createdAt || currentEntry.updatedAt || (typeof currentEntry.id==="number" ? currentEntry.id : null);
      text("journal-date",stamp?new Date(stamp).toLocaleDateString(locale(),{day:"numeric",month:"long",year:"numeric"}):"");
      text("journal-number",String(entries[section].length-entries[section].indexOf(currentEntry)).padStart(2,"0"));
    }
    show("journal-empty",!list.length);
    if(!currentEntry) return;
    show("entry-editor",true);
    $("entry-title").value=currentEntry.title||"";
    loadWriting(currentEntry);
    const link=$("entry-book");
    link.replaceChildren(option(T("No linked book"),""), ...books.map(b=>option(b.title,b.id)));
    if(currentEntry.bookId && !findBook(currentEntry.bookId)) link.add(option(currentEntry.bookTitle || T("Removed book"),currentEntry.bookId));
    link.value=String(currentEntry.bookId??"");
    wordCount(); text("entry-save-state","");
  }
  function editEntry() {
    if(!currentEntry || section==="highlights") return;
    const id=$("entry-book").value;
    Object.assign(currentEntry,{title:$("entry-title").value,body:paper.innerText??paper.textContent,
      rich:Array.from(paper.childNodes,pack),
      passages:colored().map((n,index)=>({text:n.textContent,color:n.style.backgroundColor,index})),
      bookId:id,bookTitle:id ? findBook(id)?.title || currentEntry.bookTitle : "",updatedAt:Date.now()});
    text("entry-save-state",saveEntries(section)?T("Saved"):T("Not saved"));
    wordCount();
    const q=lower($("journal-search").value.trim());
    entryIndex(entries[section].filter(n=>n===currentEntry || matchEntry(n,q)));
  }
  on("entry-title","input",editEntry); on("entry-body","input",editEntry);
  on("entry-book","change",editEntry);
  click("new-entry",()=>addEntry(section));
  click("start-page",()=>addEntry(section));
  click("entry-focus",()=>{
    const b=$("entry-focus");
    const expanded=b.getAttribute("aria-pressed")!=="true";
    spread(expanded); write("acorn_extended",expanded);window.scrollTo(0,0);
  });
  click("entry-delete",async()=>{
    if(!currentEntry || !await ask(T("Delete entry?"),currentEntry.title || T("Untitled"))) return;
    const i=entries[section].indexOf(currentEntry);
    entries[section].splice(i,1);
    if (!saveEntries(section)) entries[section].splice(i,0,currentEntry);
     journal();
  });
  on("journal-search","input",()=>{quoteBook=null; journal();});
  function search() {
    const q=lower($("global-search").value.trim()), list=$("search-results-list");
    list.replaceChildren();
    if(!q) { text("search-results-summary",T("Search your library and journal.")); return; }
    const results=[];
    function hit(label,sub,action) {
      results.push(indexItem(label,sub,()=>{ $("search-dialog").close(); action(); }));
    }
    for(const b of books) {
      if(lower(b.title+" "+b.author).includes(q)) hit(b.title,b.author,()=>details(b));
      for(const h of state(b).highlights) if(lower(h.text).includes(q)) hit(b.title+T(" · Highlight"),h.text.slice(0,110),()=>openBook(b,h));
    }
    for(const [key,list] of Object.entries(entries)) for(const n of list) {
      if(matchEntry(n,q)) hit((n.title||T("Untitled"))+" · "+(key==="notes"?T("Note"):T("Essay")),n.body?.slice(0,100),()=>switchJournal(key,n.id));
    }
    text("search-results-summary",results.length===1?"1 match":results.length+" matches");
    list.append(...results);
  }
  click("search-btn",()=>{
    $("global-search").value=""; search(); $("search-dialog").showModal();
  });
  on("global-search","input",search);

  // Desk, clock and reading log.
  const log=read("daily_reading_log",{});
  let logDirty=false, lastTick=Date.now(), lastActive=Date.now(), day="";
  const localDay=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  function saveLog() { if(logDirty && write("daily_reading_log",log)) logDirty=false; }
  const dial=$("goal-card"), summaryPanel=$("goal-summary");
  function positionGoal() {
    if(summaryPanel.hidden) return;
    const space=table.clientWidth-dial.offsetLeft-dial.offsetWidth;
    const left=space>=summaryPanel.offsetWidth+12 ? dial.offsetWidth+12 :
      dial.offsetLeft>=summaryPanel.offsetWidth+12 ? -summaryPanel.offsetWidth-12 : -dial.offsetLeft;
    const stacked=left===-dial.offsetLeft && left!==-summaryPanel.offsetWidth-12;
    summaryPanel.style.left=left+"px";
    summaryPanel.style.top=clamp(stacked?dial.offsetHeight+10:0,-dial.offsetTop,table.clientHeight-dial.offsetTop-summaryPanel.offsetHeight)+"px";
  }
  function toggleGoal(open) {
    summaryPanel.hidden=!open;
    $("goal-toggle").setAttribute("aria-expanded",String(open));
    if(open) {
      dial.style.zIndex=++topLayer;
      $("clock-goal").value=prefs.dailyGoalMinutes;clock();positionGoal();
    }
  }
  click("goal-card",e=>{if(!summaryPanel.contains(e.target)) toggleGoal(summaryPanel.hidden);});
  click("goal-close",()=>toggleGoal(false));
  on("goal-summary","submit",e=>{
    e.preventDefault();
    const next=Number($("clock-goal").value);
    if(!Number.isInteger(next)||next<1||next>1440) return;
    if(!write("workspace_prefs",{...prefs,dailyGoalMinutes:next})) return;
    prefs.dailyGoalMinutes=next;clock();toast(T("Reading goal saved."));
  });
  function clock() {
    const now=new Date(), key=localDay(now);
    if(day!==key) {
      day=key;
      $("desk-date").dateTime=day;
      text("desk-date",now.toLocaleDateString(locale(),{weekday:"long",day:"numeric",month:"long"}));
    }
    text("desk-clock",pad(now.getHours())+":"+pad(now.getMinutes()));
    const minute=now.getMinutes()+now.getSeconds()/60;
    const secondHand=$("seconds");
    if(secondHand.animate && !reduced() && (!secondHand.sweep || now.getSeconds()===0)) {
      secondHand.sweep?.cancel();
      const deg=6*(now.getSeconds()+now.getMilliseconds()/1000);
      secondHand.sweep=secondHand.animate([{transform:"rotate("+deg+"deg)"},{transform:"rotate("+(deg+360)+"deg)"}],{duration:60000,iterations:Infinity});
    }
    for(const [id,angle] of [["hours",30*(now.getHours()%12+minute/60)],["minutes",6*minute],["seconds",6*now.getSeconds()]]) $(id).setAttribute("transform","rotate("+angle+" 100 100)");
    const goal=Number(prefs.dailyGoalMinutes)||90;
    const done=Math.floor((log[day]||0)/60);
    const elapsed=Number(log[day])||0;
    const left=Math.max(0,Math.ceil(goal*60-elapsed));
    text("goal-time",done+T(" min of ")+goal+T(" min"));
    $("dial-fill").setAttribute("stroke-dashoffset",String(100-100*clamp((log[day]||0)/(60*goal),0,1)));
    $("goal-toggle").setAttribute("aria-label",T("Reading summary, ")+done+T(" of ")+goal+T(" minutes today"));
    $("goal-progress").max=goal; $("goal-progress").value=Math.min(goal,done);
    text("goal-subtitle",Math.floor(elapsed*100/(goal*60))+"% · "+(left?Math.floor(left/60)+T("m ")+pad(left%60)+T("s left"):T("Goal reached")));
  }
  let timerEnd=0, seconds=0;
  function timerDisplay() {
    text("espresso-timer-text",pad(Math.floor(seconds/60))+":"+pad(seconds%60));
    pressed($("espresso-toggle"),!!timerEnd);
    for(const cup of all(".drink")) {
      pressed(cup,!!timerEnd && drink===cup.dataset.piece);
      const pill=cup.querySelector(".cup-time");
      if(!pill) continue;
      pill.hidden=drink!==cup.dataset.piece || !seconds || (!timerEnd && seconds>=prefs.coffeeBreakMinutes*60);
      pill.textContent=(timerEnd?"":"Ⅱ ")+$("espresso-timer-text").textContent;
    }
    text("espresso-label",timerEnd?T("Pause break"):seconds===0?T("Break complete"):seconds<prefs.coffeeBreakMinutes*60?T("Resume break"):T(cap(drink)+" break"));
  }
  function resetTimer() { timerEnd=0; seconds=prefs.coffeeBreakMinutes*60; timerDisplay(); }
  click("espresso-toggle",()=>{
    if(timerEnd) { seconds=Math.max(0,Math.ceil((timerEnd-Date.now())/1000)); timerEnd=0; }
    else { if(!seconds) seconds=prefs.coffeeBreakMinutes*60; timerEnd=Date.now()+seconds*1000; }
    timerDisplay();
  });
  click("espresso-reset-btn",resetTimer);
  for(const t of ["pointerdown","keydown","wheel"]) document.addEventListener(t,()=>{lastActive=Date.now();},{passive:true});
  document.addEventListener("visibilitychange",()=>{lastTick=Date.now(); saveLog();});
  window.addEventListener("pagehide",saveLog);
  function tick() {
    const now=Date.now();
    if(timerEnd) {
      seconds=Math.max(0,Math.ceil((timerEnd-now)/1000));
      if(!seconds) { timerEnd=0; toast(T(cap(drink)+" break")+T(" break complete.")); }
      timerDisplay();
    }
    if(reader && !busy && !reader.measuring && !timerEnd && !document.hidden && document.hasFocus() &&
       !document.querySelector("dialog[open]") && now-lastActive<600000) {
      const key=localDay(new Date(now));
      log[key]=(Number(log[key])||0)+clamp((now-lastTick)/1000,0,2);
      logDirty=true;
    }
    lastTick=now;
    clock();
  }
  function selectDrink(choice) {
    draftDrink=choice;
    for(const n of all("[data-drink]")) pressed(n,n.dataset.drink===choice);
  }
  for(const n of all("[data-drink]")) n.onclick=()=>selectDrink(n.dataset.drink);
  function setBlur(amount) {
    const px=clamp(Number(amount??2.5),0,8)+"px";
    document.documentElement.style.setProperty("--art-blur",px);
    text("blur-value",px);
  }
  on("spine-blur","input",e=>setBlur(e.target.value));
  on("settings-dialog","close",()=>setBlur(prefs.spineBlur));
  function applySettings() {
    setBlur(prefs.spineBlur);
    drink=prefs.drink==="tea"?"tea":"coffee";
    for(const n of all(".drink")) n.hidden=n.dataset.piece!==drink;
    timerDisplay();
    setTheme(prefs.theme);
    show("canvas-widget",prefs.canvasEnabled);
    $("desk-view").setAttribute("aria-label",prefs.readerName ? prefs.readerName+T("’s reading desk") : T("Reading desk"));
    clock();
  }
  let archive=read("acorn_archive",[]);
  function retained(b,s,marks,pins,stats) {
    const data={highlights:marks?[]:s.highlights,bookmarks:pins?[]:s.bookmarks};
    if(!stats) for(const k of ["lastPage","totalPages","offset","lastVisiblePage","status","lastOpened","isRead"]) data[k]=s[k];
    if(stats && !data.highlights.length && !data.bookmarks.length) return null;
    return {id:b.id,title:b.title,author:b.author,fingerprint:b.fingerprint,data};
  }
  function matchArchive(r) {
    return archive.find(a=>a.fingerprint ? a.fingerprint===r.fingerprint :
      a.title===r.title && a.author===r.author && a.author && a.author!=="Unknown author");
  }
  click("reset-library",()=>{
    if(!db || busy) return toast(T("Wait until the library is available."));
    for(const id of ["clear-marks","clear-pins","clear-log"]) $(id).checked=false;
    text("reset-count",T("Remove all ")+books.length+T(" imported books and covers from Rko Reader. Your original EPUB files stay on disk. Choices below also apply to earlier resets."));
    $("reset-options").showModal();
  });
  click("review-reset",async()=>{
    const flags=["clear-marks","clear-pins","clear-log"].map(id=>$(id).checked);
    const labels=[T("book highlights"),T("bookmarks"),T("reading progress and statistics")].filter((_,i)=>flags[i]);
    if(!await ask(T("Permanently reset library?"),T("This removes all ")+books.length+T(" imported books and covers")+(labels.length?T(" and deletes ")+labels.join(", "):"")+T(". This cannot be undone. Personal journals stay intact."))) return;
    $("reset-options").close(); $("settings-dialog").close();
    await task(T("Resetting library…"),async()=>{
      const next=[...archive.map(b=>retained(b,b.data,...flags)),...books.map(b=>retained(b,state(b),...flags))].filter(Boolean);
      // Stage retained data before deleting any EPUBs.
      if(!write("acorn_reset_pending",next)) throw Error(T("Reset cancelled. Insufficient space for retained data."));
      try { await store("readwrite",s=>s.clear()); }
      catch(e) {localStorage.removeItem("acorn_reset_pending");throw e;}
      for(const b of books) {
        localStorage.removeItem("book_"+b.id); delete places["book:"+b.id];
      }
      archive=next;
      if(write("acorn_archive",archive)) localStorage.removeItem("acorn_reset_pending");
      if(flags[2]) {for(const k of Object.keys(log)) delete log[k]; logDirty=true;saveLog();}
      books.length=0;states.clear();prefs.shelfOrder=[];savePrefs();write("acorn_desk_v1",places);
      try {for(const k of Object.keys(sessionStorage)) if(k.startsWith(layoutPrefix)) sessionStorage.removeItem(k);}catch{}
      filter="all";$("library-author").value="";
      detailsBook=featured=quoteBook=null;clock();desk();library();refresh();toast(T("Library reset."));
    });
  });
  function settings() {
    $("interface-language").value=language;
    $("reader-name").value=prefs.readerName;
    $("spine-blur").value=prefs.spineBlur??2.5;
    $("daily-goal").value=prefs.dailyGoalMinutes;
    $("break-minutes").value=prefs.coffeeBreakMinutes;
    selectDrink(drink); draftTheme=prefs.theme; setTheme(draftTheme);
    $("canvas-enabled").checked=prefs.canvasEnabled;
    $("settings-dialog").showModal();
  }
  on("settings-form","submit",e=>{
    e.preventDefault();
    const prev=prefs.coffeeBreakMinutes;
    Object.assign(prefs,{readerName:$("reader-name").value.trim(),theme:draftTheme,drink:draftDrink,
      spineBlur:Number($("spine-blur").value),dailyGoalMinutes:Number($("daily-goal").value),coffeeBreakMinutes:Number($("break-minutes").value),
      canvasEnabled:$("canvas-enabled").checked});
    const next=$("interface-language").value==="ka"?"ka":"en";
    prefs.language=next;
    savePrefs();
    if(language!==next) {
      language=next; day="";
      text("entry-focus",$("entry-focus").getAttribute("aria-pressed")==="true"?T("Collapse"):T("Expand"));
      translateControls();
      refresh();
      if(view==="library") document.fonts?.ready.then(scheduleShelves);
    }
    applySettings(); arrange();
    if(prev!==prefs.coffeeBreakMinutes) resetTimer();
    $("settings-dialog").close();
  });
  function expandCanvas(expand) {
    pressed($("canvas-expand-btn"),expand);
    $("canvas-expand-btn").title=expand?T("Collapse notepad"):T("Expand notepad");
    $("canvas-expand-btn").setAttribute("aria-label",$("canvas-expand-btn").title);
    if(expand) $("canvas-textarea").focus(); else arrange();
  }
  click("canvas-expand-btn",()=>expandCanvas($("canvas-expand-btn").getAttribute("aria-pressed")!=="true"));
  on("canvas-textarea","input",e=>{
    $("canvas-to-note").disabled=!e.target.value.trim();
    text("canvas-save-state",write("desk_canvas_text",e.target.value,true)?T("Saved"):T("Not saved"));
  });
  click("canvas-to-note",()=>{
    const body=$("canvas-textarea").value.trim();
    if(body) { expandCanvas(false); addEntry("notes",body); }
  });
  document.addEventListener("keydown",e=>{
    if(busy || document.querySelector("dialog[open]")) return;
    if(e.key==="Escape") {
      if(view==="desk" && !summaryPanel.hidden) return toggleGoal(false);
      if($("canvas-expand-btn").getAttribute("aria-pressed")==="true") return expandCanvas(false);
      if(view==="journal" && $("entry-focus").getAttribute("aria-pressed")==="true") return $("entry-focus").click();
      if(selection) return clearSelection();
      if(reader) navigate(reader.back);
      return;
    }
    if((e.ctrlKey||e.metaKey) && lower(e.key)==="k") { e.preventDefault(); $("search-btn").click(); return; }
    if(!reader || e.target.closest("input,textarea,select,[contenteditable]") || e.ctrlKey || e.altKey || e.metaKey) return;
    if(e.key===" " && e.target.closest("button")) return;
    const dir=({ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1," ":1})[e.key];
    if(dir) { e.preventDefault(); turn(dir); }
  });
  async function start() {
    document.title="Rko Reader";
    applySettings(); applyType(); resetTimer();
    const tauri=window.__TAURI__;
    if(tauri?.window?.getCurrentWindow) {
      try { await tauri.window.getCurrentWindow().setTitle("Rko Reader"); } catch {}
      try { await tauri.window.getCurrentWindow().setMinSize(new tauri.dpi.LogicalSize(1024,680)); }
      catch { /* Tauri can also enforce the limits in tauri.conf.json. */ }
    }
    try { $("canvas-textarea").value=localStorage.getItem("desk_canvas_text")||""; } catch {}
    $("canvas-to-note").disabled=!$("canvas-textarea").value.trim();
    setInterval(tick,1000); setInterval(saveLog,10000);
    await task(T("Opening library…"),async()=>{
      await loadLibrary();
      const pending=read("acorn_reset_pending",null);
      if(pending && !books.length) {
        archive=pending;
        if(write("acorn_archive",pending)) localStorage.removeItem("acorn_reset_pending");
      }
      navigate("desk");
    });
    if(db) matchOldCovers().catch(problem);
  }
  start().catch(problem);
})();
