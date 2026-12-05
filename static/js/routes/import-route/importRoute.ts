// Imports

import {
  addClickListener,
    createRouteRow,
    removeDOMElement,
    showToast
} from "../../utils/ui-utils.js";

import {
    formatDistance,
    formatETA,
    formatElevation
} from "../../utils/format-utils.js";

import { initIcons } from "../../init/icons.js";
import { ERROR_MESSAGES } from "../../utils/error-constants.js";
import { cancelRouteImport, clearImportRouteInput, validateFileInput } from "./helpers.js";
import { nanoid } from "nanoid/non-secure";

// Constants

const allRoutesContainer = document.getElementById("all-routes-container");
const noRouteCardDiv = document.getElementById('no-routes-wrapper-container');

// (DOM) Route import controls
const importRouteFileInput = document.getElementById('import-route-file-input') as HTMLInputElement | null;
const importRouteNameEntry = document.getElementById('import-route-name-input') as HTMLInputElement | null;
const fileInputType = document.getElementById('file-route-input-type') as HTMLInputElement | null;

// Types / Interfaces

interface ImportedRouteResponse {
    success: boolean;
    coords?: number[][];
    message?: string;
    user_message?: string;
    route_info?: {
        route_name: string;
        distance_km: number;
        eta_seconds: number;
        elevation_gain_metres: number;
    };
}

// Functions

export async function handleRouteImport() {
  let routeName: string;
  let data: ImportedRouteResponse;

  try {

    const file = importRouteFileInput.files[0];

    if (!validateFileInput(file)) {
      return false;
    }

    data = await processImportedRouteFile(file);

    if (!data || !data.coords) {
      throw new Error(`(IMPORT ROUTE) HTTP Error: ${data}`, {cause: "Sorry, there was an error importing your route."})
    }

    if (!importRouteNameEntry.value) {
      const today = new Date();
      const formattedToday = new Intl.DateTimeFormat('en-GB', {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      }).format(today);

      routeName = `${file.name} saved on ${formattedToday}`
    }
    else {
      routeName = importRouteNameEntry.value;
    };
  }
  catch (error) {
    showToast(error.cause || "Sorry, there was an error importing your route, please try again later.")
    return;
  }

  try {

    const hash = nanoid();

    const response = await fetch(window.appConfig.apiSaveRouteUrl, {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coordinates: data.coords,
        type: "import",
        route_name: routeName,
        hash: hash
      }),
    });

    const result = await response.json();

    if (response.status === 422) {
      throw new Error(`(IMPORT ROUTE) Incorrect Imput Error : ${result}`, { cause: result.user_message || result.message || ERROR_MESSAGES.IMPORT.GENERIC})
    }

    if (!response.ok) {
      throw new Error(`(IMPORT ROUTE) HTTP Error: ${result}`, {cause: result.user_message || result.message || ERROR_MESSAGES.IMPORT.GENERIC})
    }

    if (!result.success) {
      throw new Error(`(IMPORT ROUTE) Error: ${result}`, {cause: result.user_message || result.message || ERROR_MESSAGES.IMPORT.GENERIC})
    }

    displayImportedRouteCard(result);
    removeDOMElement(noRouteCardDiv);
    cancelRouteImport();
    return true;

  } catch (err) {
    showToast(err.cause || ERROR_MESSAGES.IMPORT.GENERIC);
  }
}

export async function processImportedRouteFile(file: File): Promise<ImportedRouteResponse> {

  const form = new FormData();
  form.append("route_file", file);

  const response = await fetch(window.appConfig.apiImportRouteUrl, {
      method: 'POST',
      body: form
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
      throw new Error( data.message || `(IMPORT ROUTE) HTTP Error: ${data}`, {cause: data.user_message || data.message || "Sorry, there was an error importing your route."})
  }

  if (!data.success) {
    throw new Error(data.message || "Route import failed", {cause: ERROR_MESSAGES.generic})
  }

  if (data.success) {
      return data;
  }
  else {
      throw new Error(data.message || "Route import failed");
  }

}

export function displayImportedRouteCard(data: ImportedRouteResponse): void {

    const routeInfo = data.route_info;
    const today = new Date();

    const routeName = routeInfo.route_name

    const formattedToday = new Intl.DateTimeFormat('en-GB', {
        "day": "2-digit",
        "month": "2-digit",
        "year": "numeric"
    }).format(today);

    const distanceKm = routeInfo.distance_km;
    const formattedDistanceKm = formatDistance(distanceKm);
    const formattedETA = formatETA(routeInfo.eta_seconds);
    const formattedElevation = routeInfo.elevation_gain_metres === 0 ? "No Data" : formatElevation(routeInfo.elevation_gain_metres)



    const routeCard = createRouteRow(routeName, formattedToday, distanceKm, formattedDistanceKm, formattedETA, formattedElevation);

    if (allRoutesContainer) {
        allRoutesContainer.insertAdjacentHTML("beforeend", routeCard);
        initIcons();
    }
}

// Initialisation

const importRouteSubmitButton = document.getElementById("import-route-submit-button");
const routeInputTypes = document.querySelectorAll<HTMLInputElement>("input[name=\"import-route-method\"]");

export function initImportRoutePanel() {

  importRouteFileInput.addEventListener("change", (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    try {
      validateFileInput(file);
    } catch (error) {
      showToast(error.cause || ERROR_MESSAGES.generic);
    }
  });


  addClickListener(importRouteSubmitButton, handleRouteImport, "click");
}
