// Imports
import { createImportRoutePanelTour } from "../../tours/tours";
import { showLoginModal } from "../../ui/ui-modals";

// DOM Elements
const importRoutePanel = document.getElementById("import-route-panel");
const importRouteFileInput = document.getElementById('import-route-file-input') as HTMLInputElement | null;
const importRouteNameEntry = document.getElementById('import-route-name-input') as HTMLInputElement | null;
const mobileNavDropdownContent = document.getElementById('mobile-nav-dropdown-content');

const allowedFileTypes = ['.gpx', '.kml', '.geojson', '.fit'];


// UI Helper Functions

/**
 * Clears the import route input fields.
 */
export function clearImportRouteInput() {
  importRouteFileInput.value = "";
  importRouteNameEntry.value = "";
}

/**
 * Clears and closes the import route panel
 */
export function cancelRouteImport() {
    clearImportRouteInput();
    closeImportRoute();
};

/**
 * Opens the import route panel
 */
export function openImportRoute() {

  // This prevents non-logged in and registered users from opening the import route panel
  if (!window.appConfig.loggedIn) {
    showLoginModal(true, "import routes");
    return;
  };

  if (mobileNavDropdownContent.classList.contains("show")) mobileNavDropdownContent.classList.remove("show");

  importRoutePanel.style.width = "100vw";

  if (!localStorage.getItem('seenImportRouteTour')) {
    const importRouteTourDriver = createImportRoutePanelTour();

    importRouteTourDriver.drive();
  };
  localStorage.setItem('seenImportRouteTour', 'true');
  return;
};

/**
 * Closes the import route panel
 */
export function  closeImportRoute() {
  importRoutePanel.style.width = "0";
};

// Validation Helper Functions

/**
 * Validates the import route input
 */
export function validateFileInput(file: File | undefined): boolean {

  try {

    const fileName = file?.name;

    // this checks if a file is selected
    if (!file) {
      throw new Error("Validation Error", {cause : "Please select a file to import."});
    }

    // this checks if the file is of the correct type
    if (!allowedFileTypes.some(type => fileName.endsWith(type))) {
      throw new Error("Validation Error", {cause : "Please select a valid file to import."});
    }

    // this checks if the file size is too large (greater than 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Validation Error", {cause : "File is too large. Please select a file smaller than 5MB."});
    }

    // this checks if the file is empty or not
    if (file.size === 0) {
      throw new Error("Validation Error", {cause : "The chosen file is empty, please choose a different file."});
    }

    return true;
  }
  catch (error) {
    throw new Error(error.message, {cause: error.cause || "Sorry, there was an error validating your file, please try again later."})
  }
}
