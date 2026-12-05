//#region IMPORTS

import {
  createSavedRouteDashboardTour, createSettingsTour
} from "../tours/tours.js";
import { showLoginModal } from "./ui-modals.js";

//#endregion

//#region VAR / CONST DECLARATIONS

// Save route accordion
const saveRouteDiv = document.getElementById("save-route");
const saveRouteToggleButton = document.getElementById("save-route-toggle-button");

// Navigation panels
const mobileNavDropdownContent = document.getElementById('mobile-nav-dropdown-content');
export const savedRoutesDashContent = document.getElementById('saved-routes-dashboard');
const settingPanel = document.getElementById("settings-panel");
const importRoutePanel = document.getElementById("import-route-panel");
const exploreRoutesPanel = document.getElementById("explore-routes-panel");

//#endregion

// General panels

/**
 * Closes all panels accessible from the navigation raile
 */
export function closePanels() {
  const panels = [savedRoutesDashContent, importRoutePanel, settingPanel, exploreRoutesPanel];

  panels.forEach(panel => {
    if (panel.style.width)
    panel.style.width = "0";
  });
};

// Save route panel

export function openSavedRoutesDash() {

  // This prevents non-logged in and registered users from opening the save route panel
  if (!window.appConfig.loggedIn) {
    showLoginModal(true, "save routes");
    return;
  };

  if (mobileNavDropdownContent.classList.contains("show")) mobileNavDropdownContent.classList.remove("show");

  savedRoutesDashContent.style.width = "100vw";

  if (!localStorage.getItem('seenSavedRouteDashTour')) {
    const savedRouteDashTourDriver = createSavedRouteDashboardTour();

    savedRouteDashTourDriver.drive();
  };
  localStorage.setItem('seenSavedRouteDashTour', 'true');
  return;
};

export function closeSavedRoutesDash() {
  savedRoutesDashContent.style.width = "0";
};

// Settings panel

export function openSettings() {
  settingPanel.style.width = "100vw";

  if (mobileNavDropdownContent.classList.contains("show")) mobileNavDropdownContent.classList.remove("show");

  if (!localStorage.getItem('seenSettingsTour')) {
    const settingsTourDriver = createSettingsTour();

    settingsTourDriver.drive();
  };
  localStorage.setItem('seenSettingsTour', 'true');
  return;
};

export function closeSettings() {
  settingPanel.style.width = "0";
};

// Explore routes panel

export function openExploreRoutesPanel() {
  if (mobileNavDropdownContent.classList.contains("show")) mobileNavDropdownContent.classList.remove("show");

  exploreRoutesPanel.style.width = "100vw";
  return;
}

export function closeExploreRoutesPanel() {
  exploreRoutesPanel.style.width = "0";
}

// Save route dropdown

export function toggleSaveRouteContainer() {
  const isOpen = saveRouteToggleButton.classList.toggle("opened");

    if (isOpen) {
        saveRouteDiv.style.height = `${saveRouteDiv.scrollHeight}px`;
    } else {
        saveRouteDiv.style.height = "0px";
    }
};

export function collapseSaveRouteContainer() {
  if (saveRouteToggleButton) {
    saveRouteToggleButton.classList.remove("opened");
  }

  if (saveRouteDiv) {
    saveRouteDiv.style.height = "0px";
  }
}

export function updateSaveRouteContainer() {
  collapseSaveRouteContainer();

  return true;
}

//#endregion
