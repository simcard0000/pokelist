// #region TOP LEVEL GETTING ELEMENTS
var uploadDecklistTxt = document.getElementById("uploadDecklistTxt");
var uploadDecklistTxtLabel = document.getElementById("uploadDecklistTxtLabel");
var generatePDFButton = document.getElementById("buttonGenerate");
var PDFElement = document.getElementById('pdf');
// #endregion

// #region CUSTOM ADD_ROW FUNCTIONS
const addRowImport = function (table, dataObj) {
    table.addData(dataObj)
        .then(function (rows) {
            const rowAdded = rows[0];
            console.log("Add Row (Import): Row inserted to: %s, at position: %d.", table.element.id, rowAdded.getPosition() - 1);
            if (table.getDataCount() > 1) {
                table.showColumn("delete_row");
            }
            rowAdded.validate();
        });
}
// #endregion

// #region CUSTOM BUTTON FORMATS + FOCUSING FUNCTIONS
const addFormat = function (cell, formatterParams, onRendered) {
    return "➕";
};

const addRow = function (e, cell) {
    let currentTable = cell.getTable();
    let currentTableId = currentTable.element.id;
    currentTable.addRow({}, false, cell.getRow())
        .then(function (addrow) {
            console.log("Add Row: Row inserted to: %s, at position: %d.", currentTableId, addrow.getPosition() - 1);
            if (currentTable.getDataCount() > 1) {
                currentTable.showColumn("delete_row");
            }
        })
        .catch(function (error) {
            console.error("Error: Could not add a new row to table: %s.", currentTableId);
        });
};

const deleteFormat = function (cell, formatterParams, onRendered) {
    return "❌";
};

const deleteRow = function (e, cell) {
    let currentRow = cell.getRow();
    let currentTable = cell.getTable();
    let currentRowPosition = currentRow.getPosition() - 1;
    currentRow.delete()
        .then(function (deleterow) {
            console.log("Row Delete: at position: %d.", currentRowPosition);
            if (currentTable.getDataCount() == 1) {
                currentTable.hideColumn("delete_row");
            }
        })
        .catch(function (error) {
            console.error("Error: Could not delete row at: %d.", currentRowPosition);
        });
};

const customNavigationCapture = function (e, table) {
    const ranges = table.getRanges();
    if (ranges.length > 0) {
        const activeCell = ranges[0].getCells()[0][0];
        const activeCellRow = activeCell.getRow();
        const activeCellColumn = activeCell.getColumn();
        const activeCellColumnDef = activeCellColumn.getDefinition();
        const hasNextRow = activeCellRow.getNextRow();
        const hasNextColumn = activeCellColumn.getNextColumn();
        const cellRowPosition = activeCellRow.getPosition()
        const cellFieldName = activeCellColumnDef.field;
        const isEditable = activeCellColumnDef.editor;
        // Case 1: Making sure Enter can be used to Add and Delete rows
        if (e.key === "Enter" && !isEditable) {
            e.preventDefault();
            e.stopPropagation();
            if (activeCell.getField() == "add_row") {
                addRow(e, activeCell);
            } else if (activeCell.getField() == "delete_row") {
                deleteRow(e, activeCell);
            }
            // Case 2: Moving down through the DOM to the next table / element
        } else if ((e.key === "ArrowDown" && !hasNextRow) || (e.key === "Tab" && !hasNextRow && !hasNextColumn)) {
            e.preventDefault();
            e.stopPropagation();
            let nextTargetTable = trainerTable;
            if (table.element.id == "trainerTable") {
                nextTargetTable = energyTable;
            } else if (table.element.id == "energyTable") {
                generatePDFButton.focus();
                return;
            }
            const nextRanges = nextTargetTable.getRanges();
            if (nextRanges.length > 0) {
                const nextActiveCell = nextRanges[0].getCells()[0][0];
                nextActiveCell.edit();
                return;
            }
            // Case 3: Moving back up through the DOM to the previous table / element
        } else if ((e.key === "ArrowUp" && cellRowPosition == 1) || (e.shiftKey && e.key === "Tab" && cellRowPosition == 1 && cellFieldName === "qty")) {
            e.preventDefault();
            e.stopPropagation();
            let beforeTargetTable = trainerTable;
            if (table.element.id == "trainerTable") {
                beforeTargetTable = pokemonTable;
            } else if (table.element.id == "pokemonTable") {
                uploadDecklistTxtLabel.focus();
                return;
            }
            let beforeTargetTableRows = beforeTargetTable.getRows();
            let lastRow = beforeTargetTableRows[beforeTargetTableRows.length - 1]
            let lastRowCells = lastRow.getCells();
            let lastEditableCell = lastRowCells.findLast(cell => cell.getColumn().getDefinition().editor)
            lastEditableCell.edit();
        }
    }
}

// #region CREATE TABLES
var pokemonTable = new Tabulator("#pokemonTable", {
    data: [{ id: 0, qty: 0, name: "Update Me!" }],
    layout: "fitColumns",
    resizableColumns: false,
    dataLoader: true,
    selectableRange: 1,
    selectableRangeAutoFocus: false,
    editTriggerEvent: "focus",
    selectableRangeBlurEditOnNavigate: false,
    columns: [
        { title: "Quantity", field: "qty", width: "10%", formatter: "plaintext", widthShrink: 2, editor: "number", headerSort: false, resizable: false, validator: ["min:1", "max:4"] },
        { title: "Name", field: "name", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false },
        { title: "Set", field: "set", width: "15%", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false, validator: ["minLength:3", "maxLength:3", "alphanumeric"] },
        { title: "Collection Number", field: "coll_num", width: "15%", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false, validator: ["minLength:1", "maxLength:3", "numeric"] },
        { title: "Regulation Mark", field: "reg_mark", width: "15%", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false, validator: ["minLength:1", "maxLength:1", "alphanumeric"] },
        { field: "add_row", formatter: addFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: addRow, widthShrink: 2, headerSort: false, resizable: false, cssClass: "buttonColumn" },
        { field: "delete_row", formatter: deleteFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: deleteRow, widthShrink: 2, headerSort: false, resizable: false, visible: false }
    ],
});
pokemonTable.element.addEventListener("keydown", (e) => customNavigationCapture(e, pokemonTable));

var trainerTable = new Tabulator("#trainerTable", {
    data: [{ id: 0, qty: 0, name: "Update Me!" }],
    layout: "fitColumns",
    resizableColumns: false,
    dataLoader: true,
    selectableRange: 1,
    selectableRangeAutoFocus: false,
    editTriggerEvent: "focus",
    selectableRangeBlurEditOnNavigate: false,
    columns: [
        { title: "Quantity", field: "qty", width: "15%", formatter: "plaintext", widthShrink: 2, editor: "number", headerSort: false, resizable: false, validator: ["min:1", "max:4"] },
        { title: "Name", field: "name", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false },
        { field: "add_row", formatter: addFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: addRow, widthShrink: 2, headerSort: false, resizable: false, cssClass: "buttonColumn" },
        { field: "delete_row", formatter: deleteFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: deleteRow, widthShrink: 2, headerSort: false, resizable: false, visible: false, cssClass: "buttonColumn" }
    ],
});
trainerTable.element.addEventListener("keydown", (e) => customNavigationCapture(e, trainerTable));

var energyTable = new Tabulator("#energyTable", {
    data: [{ id: 0, qty: 0, name: "Update Me!" }],
    layout: "fitColumns",
    resizableColumns: false,
    dataLoader: true,
    selectableRange: 1,
    selectableRangeAutoFocus: false,
    editTriggerEvent: "focus",
    selectableRangeBlurEditOnNavigate: false,
    columns: [
        { title: "Quantity", field: "qty", width: "15%", formatter: "plaintext", widthShrink: 2, editor: "number", headerSort: false, resizable: false, validator: ["min:1", "max:60"] },
        { title: "Name", field: "name", formatter: "plaintext", widthShrink: 2, editor: "input", headerSort: false, resizable: false },
        { field: "add_row", formatter: addFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: addRow, widthShrink: 2, headerSort: false, resizable: false, cssClass: "buttonColumn" },
        { field: "delete_row", formatter: deleteFormat, hozAlign: "center", width: "5%", vertAlign: "center", cellClick: deleteRow, widthShrink: 2, headerSort: false, resizable: false, visible: false, cssClass: "buttonColumn" }
    ],
});
energyTable.element.addEventListener("keydown", (e) => customNavigationCapture(e, energyTable));
// #endregion

// #region DECKLIST PARSING
// Helper function - query TCGDex API for getting a set:
function getSet(potentialSetId, potentialCardId, setIn) {
    return fetch('https://api.tcgdex.net/v2/en/sets/' + potentialSetId)
        .then(response => response.json())
        .then(result => {
            if (result) {
                let setInUppercase = setIn.toUpperCase();
                if ((result["abbreviation"]["official"] && result["abbreviation"]["official"].toUpperCase() == setInUppercase)
                    || (result["tcgOnline"] && result["tcgOnline"].toUpperCase() == setInUppercase)
                    || (result["id"].toUpperCase() == setInUppercase)) {
                    return Promise.resolve(potentialCardId);
                } else {
                    return Promise.reject(new Error("Error (TCGDex API getSet): Potential fields for set does not match setIn from import."));
                }
            } else {
                return Promise.reject(new Error("Error (TCGDex API getSet): No set was found with the given set id..."));
            }
        })
}

// Helper function - for updating the trainer and energy tables:
function updateTrainerAndEnergy(tableSubset, table) {
    tableSubset.forEach(item => {
        const item_split = item.split(" ");
        const qtyIn = parseInt(item_split[0]);
        const nameIn = item_split.slice(1, -2).join(" ");
        // If there already exists a row with the name, just add the qty to it:
        const findMatchingNamesInTable = table.searchRows("name", "=", nameIn);
        if (!findMatchingNamesInTable?.length) {
            addRowImport(table, { qty: qtyIn, name: nameIn });
        } else {
            findMatchingNamesInTable[0].update({ qty: findMatchingNamesInTable[0].getData().qty + qtyIn });
        }
    });
}

function parseDeckList(textContent) {
    try {
        const textLines = textContent.split(/\r?\n/);
        // Positions of Pokemon, Trainer, and Energy information:
        const pokemonIndex = textLines.findIndex((item) => item.startsWith("Pokémon: "));
        const trainerIndex = textLines.findIndex((item) => item.startsWith("Trainer: "));
        const energyIndex = textLines.findIndex((item) => item.startsWith("Energy: "));
        const totalCardsIndex = textLines.findIndex((item) => item.startsWith("Total Cards: "));
        const pokemonSubset = textLines.slice(pokemonIndex + 1, trainerIndex - 1);
        const trainerSubset = textLines.slice(trainerIndex + 1, energyIndex - 1);
        const energySubset = (totalCardsIndex == -1 ? textLines.slice(energyIndex + 1) : textLines.slice(energyIndex + 1, totalCardsIndex - 1));
        // Clear the input tables (which will be populated with the text content):
        pokemonTable.clearData();
        trainerTable.clearData();
        energyTable.clearData();
        // Start spinner / loading state to show while fetches are happening:
        uploadDecklistTxt.disabled = true;
        uploadDecklistTxtLabel.textContent = "⌛ Loading Deck List..."
        var loadingArea = document.getElementById("loadingArea");
        loadingArea.style.display = "block";
        // Setting data in the Pokemon table:
        pokemonSubset.forEach(item => {
            const itemSplit = item.split(" ");
            const qtyIn = parseInt(itemSplit[0]);
            const nameIn = itemSplit.slice(1, -2).join(" ");
            const setIn = itemSplit.at(-2);
            const collIn = itemSplit.at(-1);
            // First step of TCGDex API call - get the possible cards from the card name:
            fetch('https://api.tcgdex.net/v2/en/cards?name=eq:' + nameIn)
                .then(response => response.json())
                .then(result => {
                    if (result) {
                        // For all potential cards, map to get all internal set ids and set up Promises to check given set id:
                        const potentialSetIds = result.map(x => [x["id"].split("-").slice(0, -1).join(""), x["id"]]);
                        Promise.any(potentialSetIds.map(x => getSet(x[0], x[1], setIn)))
                            .then(returnedCardId => {
                                // Finally, get the correct regulation mark:
                                fetch('https://api.tcgdex.net/v2/en/cards/' + returnedCardId)
                                    .then(response => response.json())
                                    .then(result => {
                                        if (result && result["regulationMark"]) {
                                            const regulationMark = result["regulationMark"];
                                            addRowImport(pokemonTable, { qty: qtyIn, name: nameIn, set: setIn, coll_num: collIn, reg_mark: regulationMark });
                                        } else {
                                            console.warn("Warning (TCGDex API): No card was found with the given card id that had a regulation mark. Adding row anyways...")
                                            addRowImport(pokemonTable, { qty: qtyIn, name: nameIn, set: setIn, coll_num: collIn });
                                        }
                                    })
                            }).catch(error => {
                                if (error instanceof AggregateError) {
                                    console.warn("Warning (TCGDex API): No card was found with a matching set. Adding row anyways...")
                                    addRowImport(pokemonTable, { qty: qtyIn, name: nameIn, set: setIn, coll_num: collIn });
                                }
                            })
                    } else {
                        console.error("Error: From file upload - there was no item found with the following name: %s.", nameIn)
                    }
                })
                .finally(() => {
                    uploadDecklistTxt.disabled = false;
                    uploadDecklistTxtLabel.textContent = "⬆️ Import Deck List"
                    loadingArea.style.display = "none";
                })
        });
        updateTrainerAndEnergy(trainerSubset, trainerTable);
        updateTrainerAndEnergy(energySubset, energyTable);
    } catch (error) {
        console.error("Error: Text contents are improperly formatted. Please make sure you are only using approved deck list formats.")
    }
}

// Import: file upload .txt, paste text. Format: TCGL, Limitless
// 1. File upload .txt
uploadDecklistTxt.addEventListener("change", readDecklistTxt);
function readDecklistTxt(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith("text")) {
        const reader = new FileReader();
        reader.onload = () => parseDeckList(reader.result);
        reader.readAsText(file);
    } else {
        console.error("Error: File uploaded is not .txt type.")
    }
}
// 2. Paste text:
const buttonInput = document.getElementById("buttonPaste");
buttonInput.addEventListener("click", readDeckListPaste);
function readDeckListPaste(event) {
    try {
        navigator.clipboard.readText().then(clipText => parseDeckList(clipText));
    } catch (error) {
        console.error("Error: Could not read contents of clipboard. Please make sure you are pasting only deck list text.");
    }
}
// #endregion

// #region DRAWING PDF

// Bytes to Blob conversion helper (for Edge/Chrome compatability):
function bytesToBlobShow(bytes) {
    // Function adapted from: https://stackoverflow.com/questions/55496361/microsoft-edge-doesnt-display-pdf-in-iframe-with-src-dataapplication-pdf
    var blob = new Blob([bytes], { type: 'application/pdf' });
    blob = window.URL.createObjectURL(blob);
    PDFElement.src = blob;
}

// Current Pokemon static asset form link: "http://www.pokemon.com/static-assets/content-assets/cms2/pdf/play-pokemon/rules/play-pokemon-deck-list-85x11.pdf"
// Setting up variables for the decklist PDF:
var PDFDocument = PDFLib.PDFDocument;
var StandardFonts = PDFLib.StandardFonts;
var rgb = PDFLib.rgb;
const defaultColour = rgb(0, 12 / 255, 148 / 255);
const decklistPdfUrl = "./assets/play-pokemon-deck-list-85x11.pdf"
const maxPokemonSheetRows = 10;
const maxTrainerSheetRows = 18;
const maxEnergySheetRows = 4;
// Initializing PDF:
async function createPdf() {
    const originalPdfBytes = await fetch(decklistPdfUrl).then(res => res.arrayBuffer())
    const pdfDoc = await PDFDocument.load(originalPdfBytes);
    // Adding fonts to PDF:
    const HelveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)
    // Saving and showing the base PDF:
    const pdfBytes = await pdfDoc.save();
    bytesToBlobShow(pdfBytes);
    return [pdfDoc, HelveticaFont];
}
const pdfInitialization = await createPdf();
const originalDecklistPDF = pdfInitialization[0];
const HelveticaFontOut = pdfInitialization[1];

// Generate PDF button callbacks:
generatePDFButton.addEventListener("click", setPDFEdits);
generatePDFButton.addEventListener("click", firstPDFEdit, { once: true });

// Helper function for drawing text:
function drawHelp(page, text, x, y, size = 10) {
    page.drawText(text, {
        x: x,
        y: y,
        size: size,
        font: HelveticaFontOut,
        color: defaultColour
    })
}

// After first click of the generate PDF button, update the button text:
function firstPDFEdit() {
    if (generatePDFButton.textContent !== "🔄️Re-Generate PDF") {
        generatePDFButton.textContent = "🔄️Re-Generate PDF"
    }
}

async function setPDFEdits() {
    const newDecklistPDF = await PDFDocument.create();
    const [page] = await newDecklistPDF.copyPages(originalDecklistPDF, [0]);
    newDecklistPDF.insertPage(0, page);
    // Page width = 612, Page height = 792
    let drawx = 0;
    let drawy = 737.25;
    // Part 1: Draw Format x
    const selectedFormat = document.querySelector('input[name="format"]:checked');
    if (selectedFormat.id == "formatStandard") {
        drawx = 155.5;
    } else if (selectedFormat.id == "formatExpanded") {
        drawx = 205.5;
    }
    drawHelp(page, "x", drawx, drawy, 15);
    // Part 2: Draw Personal Info text
    drawy = 712;
    // Part 2.1 Draw Player Name
    drawx = 92;
    const inputPlayerName = document.getElementById("playerName").value;
    let nameTextSize = inputPlayerName.length > 20 ? 6.5 : 10;
    drawHelp(page, inputPlayerName, drawx, drawy, nameTextSize);
    // Part 2.2 Draw Player ID
    drawx = 279;
    const inputPlayerId = document.getElementById("playerID").value;
    drawHelp(page, inputPlayerId, drawx, drawy);
    // Part 2.3 Draw Date of Birth
    const inputPlayerDOBWhole = document.getElementById("playerDOB").value || "-/-/-";
    const DOBParts = inputPlayerDOBWhole.split("/");
    // Part 2.3.1 Draw MM of DOB
    drawx = 495;
    drawHelp(page, DOBParts[0], drawx, drawy);
    // Part 2.3.2 Draw DD of DOB
    drawx = 523;
    drawHelp(page, DOBParts[1], drawx, drawy);
    // Part 2.3.3 Draw YYYY of DOB
    drawx = 550;
    drawHelp(page, DOBParts[2], drawx, drawy);
    // Part 3: Draw Division x
    drawx = 374.75;
    const selectedDivison = document.querySelector('input[name="division"]:checked');
    if (selectedDivison.id == "divisionJunior") {
        drawy = 675;
    } else if (selectedDivison.id == "divisionSenior") {
        drawy = 662;
    } else if (selectedDivison.id == "divisionMasters") {
        drawy = 648;
    }
    drawHelp(page, "x", drawx, drawy, 15);
    // Part 4: Draw Pokemon list
    const allPokemon = pokemonTable.getData();
    const drawQtyX = 273;
    const drawNameX = 298;
    const drawSetX = 475;
    const drawNumX = 518; // o.g. was 512
    const drawRegX = 555;
    var drawRowY = 587;
    let drawRowYDecrement = (allPokemon.length > maxPokemonSheetRows) ? 10 : 13.2;
    let tableTextSize = (allPokemon.length > maxPokemonSheetRows) ? 8 : 10;
    for (const pokemon of allPokemon) {
        drawHelp(page, String(pokemon.qty), drawQtyX - (String(pokemon.qty).length - 1) * 2.25, drawRowY, tableTextSize);
        drawHelp(page, String(pokemon.name), drawNameX, drawRowY, tableTextSize);
        drawHelp(page, String(pokemon.set), drawSetX, drawRowY, tableTextSize);
        drawHelp(page, String(pokemon.coll_num), drawNumX - (String(pokemon.coll_num).length - 1) * 2.25, drawRowY, tableTextSize);
        drawHelp(page, String(pokemon.reg_mark), drawRegX, drawRowY, tableTextSize);
        drawRowY -= drawRowYDecrement;
    }
    // Part 5: Draw Trainer list
    const allTrainer = trainerTable.getData();
    drawRowYDecrement = (allTrainer.length > maxTrainerSheetRows) ? 10 : 13.2;
    tableTextSize = (allTrainer.length > maxTrainerSheetRows) ? 8 : 10;
    drawRowY = 411;
    for (const trainer of allTrainer) {
        drawHelp(page, String(trainer.qty), drawQtyX - (String(trainer.qty).length - 1) * 2.25, drawRowY, tableTextSize);
        drawHelp(page, String(trainer.name), drawNameX, drawRowY, tableTextSize);
        drawRowY -= drawRowYDecrement;
    }
    // Part 6: Draw Energy list
    const allEnergy = energyTable.getData();
    drawRowYDecrement = (allEnergy.length > maxEnergySheetRows) ? 10 : 13.2;
    tableTextSize = (allEnergy.length > maxEnergySheetRows) ? 8 : 10;
    drawRowY = 128.5;
    for (const energy of allEnergy) {
        drawHelp(page, String(energy.qty), drawQtyX - (String(energy.qty).length - 1) * 2.25, drawRowY, tableTextSize);
        drawHelp(page, String(energy.name), drawNameX, drawRowY, tableTextSize);
        drawRowY -= drawRowYDecrement;
    }
    // Saving and showing the PDF:
    const pdfBytes = await newDecklistPDF.save();
    bytesToBlobShow(pdfBytes);
}
// #endregion