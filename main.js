// Do your work here...
document.addEventListener("DOMContentLoaded", function () {
  const books = [];
  const STORAGE_KEY = "BOOKSHELF_APP";
  const bookForm = document.getElementById("bookForm");
  const incompleteBookList = document.getElementById("incompleteBookList");
  const completeBookList = document.getElementById("completeBookList");
  const searchBookForm = document.getElementById("searchBook");
  const searchInput = document.getElementById("searchBookTitle");

  // Fungsi Navigasi
  window.showPage = function (pageId) {
    const pages = document.querySelectorAll(".page");
    pages.forEach((page) => {
      page.style.display = "none";
    });

    document.getElementById(`page-${pageId}`).style.display = "block";

    if (pageId === "home") {
      renderBooks();
    }
  };

  // Logika Penyimpanan Data
  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    if (searchInput.value === "") {
      renderBooks();
    } else {
      applySearchFilter();
    }
  }

  function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);
    if (data !== null) {
      books.push(...data);
    }
    renderBooks();
  }

  // Fungsi Tambah Buku
  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = Number(document.getElementById("bookFormYear").value);
    const isComplete = document.getElementById("bookFormIsComplete").checked;

    const bookObject = {
      id: +new Date(),
      title,
      author,
      year,
      isComplete,
    };

    books.push(bookObject);
    saveData();
    bookForm.reset();
    showPage("home");
  });

  // Fungsi Render Buku
  function renderBooks(filteredBooks = books) {
    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    for (const book of filteredBooks) {
      const bookElement = createBookElement(book);
      if (book.isComplete) {
        completeBookList.append(bookElement);
      } else {
        incompleteBookList.append(bookElement);
      }
    }
  }

  function createBookElement(bookObject) {
    const container = document.createElement("div");
    container.setAttribute("data-bookid", bookObject.id);
    container.setAttribute("data-testid", "bookItem");

    container.innerHTML = `
      <h3 data-testid="bookItemTitle">${bookObject.title}</h3>
      <p data-testid="bookItemAuthor">Penulis: ${bookObject.author}</p>
      <p data-testid="bookItemYear">Tahun: ${bookObject.year}</p>
      <div class="action-buttons">
        <button data-testid="bookItemIsCompleteButton" class="btn-status">
          ${bookObject.isComplete ? "Belum selesai dibaca" : "Selesai dibaca"}
        </button>
        <button data-testid="bookItemDeleteButton" class="btn-delete">Hapus Buku</button>
        <button data-testid="bookItemEditButton" class="btn-edit">Edit Buku</button>
      </div>
    `;

    container
      .querySelector(".btn-status")
      .addEventListener("click", () => toggleBookStatus(bookObject.id));
    container
      .querySelector(".btn-delete")
      .addEventListener("click", () => removeBook(bookObject.id));
    container
      .querySelector(".btn-edit")
      .addEventListener("click", () => editBook(bookObject));

    return container;
  }

  // Fungsi Aksi Buku
  function toggleBookStatus(bookId) {
    const bookTarget = books.find((b) => b.id === bookId);
    if (bookTarget) {
      bookTarget.isComplete = !bookTarget.isComplete;
      saveData();
    }
  }

  function removeBook(bookId) {
    const isConfirmed = confirm("Hapus buku ini?");
    if (isConfirmed) {
      const bookIndex = books.findIndex((b) => b.id === bookId);
      if (bookIndex !== -1) {
        books.splice(bookIndex, 1);
        saveData();
      }
    }
  }

  function editBook(book) {
    const isConfirmed = confirm(`Edit buku "${book.title}"?`);
    if (isConfirmed) {
      document.getElementById("bookFormTitle").value = book.title;
      document.getElementById("bookFormAuthor").value = book.author;
      document.getElementById("bookFormYear").value = book.year;
      document.getElementById("bookFormIsComplete").checked = book.isComplete;

      const submitBtn = document.getElementById("bookFormSubmit");
      submitBtn.innerHTML = "Masukkan Buku ke rak";
      submitBtn.style.backgroundColor = "#070401";

      const bookIndex = books.findIndex((b) => b.id === book.id);
      if (bookIndex !== -1) {
        books.splice(bookIndex, 1);
        saveData();
      }

      showPage("add");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Pencarian Buku
  searchBookForm.addEventListener("submit", (e) => e.preventDefault());
  searchInput.addEventListener("input", applySearchFilter);

  function applySearchFilter() {
    const searchTitle = searchInput.value.toLowerCase();
    const filteredBooks = books.filter((book) =>
      book.title.toLowerCase().includes(searchTitle),
    );
    renderBooks(filteredBooks);
  }

  loadDataFromStorage();
  showPage("home");
});
