sap.ui.define([
	"sap/ui/core/format/DateFormat"
], function (DateFormat) {
	"use strict";

	return {

		/**
		 * Rounds the number unit value to 2 digits
		 * @public
		 * @param {string} sValue the number string to be rounded
		 * @returns {string} sValue with 2 digits rounded
		 */
		numberUnit: function (sValue) {
			if (!sValue) {
				return "";
			}
			return parseFloat(sValue).toFixed(2);
		},
		fnToFixed: function (sValue) {

			return parseInt(sValue);
		},
		fnToFixedE: function (sValue) {

			return parseInt(sValue).toString();
		},
		fnDisOrEditComp: function (sMode, bEdit) {
			if (sMode === "display") {
				return true;
			} else if (sMode === "change" && bEdit === "") {
				return true;
			} else {
				return false;
			}
		},

		fnDisOrEditComp1: function (sMode, bEdit) {
			if (sMode === "display" && bEdit === "X") {
				return true;
			} else if (sMode === "display" && bEdit === "X") {
				return true;
			} else {
				return false;
			}
		},

		QtyValueState: function (bFlag) {
			if (bFlag) {
				return "Warning";
			} else {
				return "None";
			}
		},
		custBlock: function (sValue) {
			if (sValue !== "") {
				return "Customer Blocked";
			} else {
				return "";
			}
		},
		showManagerActions: function (sValue) {

			if (sValue === "X") {
				return "false";
			} else {
				return "true";
			}
		},
		convertDateFormat: function (sValue) {
			if (sValue !== "" && sValue !== "00000000" && sValue !== null) { //Suman added 0 and null checks for #193244# Active Checks Showing Value in Voided Date Field in Bob Desk
				return sValue.substr(4, 2) + "-" + sValue.substr(6, 2) + "-" + sValue.substr(0, 4);
			}
			return "";
		},
		warrantyStateFormat: function (sValue) {

			var sState = "Information";
			if (sValue !== "") {
				if (sValue === "Y") {
					sState = "Success";
				} else if (sValue === "N") {
					sState = "Error";
				} else if (sValue === "NA") {
					sState = "None";
				} else if (sValue === "X") {
					sState = "None";
				} else if (sValue === "E") {
					sState = "Information";
				}
			}
			return sState;
		},
		warrantyTextFormat: function (sValue) {

			var sStatusText = "";
			if (sValue !== "") {
				if (sValue === "Y") {
					sStatusText = "Yes";
				} else if (sValue === "N") {
					sStatusText = "No";
				} else if (sValue === "NA") {
					sStatusText = "N/A";
				} else if (sValue === "X") {
					sStatusText = "N/A";
				} else if (sValue === "E") {
					sStatusText = "Extended";
				}
			}
			return sStatusText;
		},

		warrantyActive: function (sValue) {

			var bFlag = false;
			if (sValue !== "") {
				if (sValue === "Y") {
					bFlag = false;
				} else if (sValue === "N") {
					bFlag = false;
				} else if (sValue === "NA") {
					bFlag = false;
				} else if (sValue === "E") {
					bFlag = true;
				}
			}
			return bFlag;
		},

		hidedots: function (sValue) {
			if (sValue.toString().indexOf("-") > -1) {
				return "";
			} else {
				return sValue;
			}
		},
		removeLeadingZeros: function (sValue) {
			console.log(sValue);
			return parseInt(sValue);
		},
		getSystemName: function (sValue) {
			var sSystemName = "";
			if (sValue === "DE1") {
				sSystemName = "Development";
			} else if (sValue === "QE1") {
				sSystemName = "Quality";
			} else if (sValue === "ER1") {
				sSystemName = "Production";
			}
			return sSystemName;
		},
		strCredit: function (sValue) {
			var amount, finalResult;
			if (sValue === null || sValue === undefined) {
				return;
			}
			if (sValue < 0) {
				//return sValue.substr(1);
				amount = parseFloat(sValue);
				finalResult = amount.toLocaleString('en-US', {
					style: 'currency',
					currency: 'USD'
				});
				return finalResult.replace("$", '').substr(1); //If balance negative removing negative symbol

			} else {
				//return sValue;
				amount = parseFloat(sValue);
				finalResult = amount.toLocaleString('en-US', {
					style: 'currency',
					currency: 'USD'
				});
				return finalResult.replace("$", '');
			}
		},
		strCreditDesc: function (sValue) {
			if (sValue === null || sValue === undefined || sValue === 0.00 || sValue <= 0) {
				return 'Available Credit';
			} else if (sValue > 0) {
				return "Customer Owes";
			}
		},
		//Added by apaleru to show Account Status Begin
		accountStatus: function (sValue) {

			if (sValue === "open") {
				return "";
			}
			if (sValue === "hold") {
				return "Contact Wells Fargo Financial Customer Service";
			}
			if (sValue === "error" || sValue === "unknown") {
				return "Error.Please retry";
			} else {
				return "Closed/Expired";
			}

		},
		accountStatusState: function (sValue) {
			if (sValue === "unknown" || sValue === "error") {
				return "Error";
			}
			if (sValue === "hold") {
				return "Error";
			}
			if (sValue === "open") {
				return;
			} else {
				return "Error";
			}

		},
		accountStatusIcon: function (sValue) {
			if (sValue === "open") {
				return;
			}
			if (sValue === "hold") {
				return "sap-icon://pending";
			}
			if (sValue === "error" || sValue === "unknown") {
				return "sap-icon://status-error";
			} else {
				return "sap-icon://locked";
			}
		},
		accountStatusButtons: function (sValue) {
			if (sValue === "open") {
				return true;
			} else {
				return false;
			}
		},
		// Begin of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
		paymentOptions: function (x) {
			// 			var Amount = parseFloat(x.Authamount).toFixed(2);
			//SR 89023  - Enable Previous PAyments - update Authamoutn field to point to CcLimit field - chornigold - 6/18/2021
			var Amount = parseFloat(x.CcLimit).toFixed(2);
			var returnValue = x.CcType + "\xa0\xa0\xa0\xa0" + (x.AuthDate.getMonth() + 1) + "/" + x.AuthDate.getDate() + "/" + x.AuthDate.getFullYear() +
				"\xa0\xa0\xa0\xa0" + "$" + Amount;
			return returnValue;
		},
		maskccnumber: function (x) {
			var returnValue = x.CcNumber.substring(0, 2) + '**********' + x.CcNumber.substr(-4);
			return returnValue;
		},

		maskCardNumber: function (sValue, cValue) {
			//SR 198138 - added web payment types - chornigold - 8/23/2023
			if (cValue === "MC" || cValue === "VISA" || cValue === "AMEX" || cValue === "DISC" || cValue === "WMC" || cValue === "WAMX" || cValue ===
				"WDIS" || cValue === "WVIS") {
				if (sValue !== null && sValue !== undefined) {
					var returnValue = sValue.substring(0, 2) + '**********' + sValue.substr(-4);
					return returnValue;
				}
			} else {
				return sValue;
			}
		},
		maskCardNumberNew2024: function (sValue, cValue) {

			if (cValue === 'CHKE' || cValue === 'CHKM' || cValue === 'CHKP' || cValue === 'CUAR') return cValue;
			else {

			if (sValue !== null && sValue !== undefined && sValue !== '' && sValue.length <= 2) return sValue;
			if (sValue !== null && sValue !== undefined && sValue !== '' && sValue.length >= 3 && sValue.length < 6) return sValue.substring(0, 2) +
				'**********';

			if (sValue !== null && sValue !== undefined && sValue !== '' && sValue.length >= 6) {
				var returnValue = sValue.substring(0, 2) + '**********' + sValue.substr(-4);
				return returnValue;
			}
			}

		},

		// End of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
		//Added by apaleru to show Account Status End

		partialDelText: function (sValue) {

			if (sValue !== undefined && sValue !== null) {
				var str = sValue.replaceAll('$Line', '');
				var displayKeyStr =
					'<div class="item-cntr"><div class="t-header"><div class="t-h-v">Item</div><div class="t-h-v">SKU</div></div><div class="t-body">';
				str = str.replaceAll('$', ' ');
				str = str.split(' Item ');
				var htmlStr = '<div class="sche-cntr"><p class="partialDelError">' + str.splice(0, 1) + '</p>' + displayKeyStr;
				for (var i = 0; i < str.length; i++) {
					var inStr = str[i].replace(' Sku ', ' ');
					inStr = inStr.split(' ');
					if (inStr.length) {
						htmlStr += '<div class="t-b-v">' + inStr[0].trim() + '</div><div class="t-b-v">' + inStr[1].trim() + '</div>';
					}
				}
				htmlStr += '</div></div></div>';
				setTimeout(function () {
					var elem = document.querySelector('.partialDel');
					if (elem) {
						elem.innerHTML = htmlStr;
					}
				}, 350)

			} else {
				return
			}

		},

		docuStatusOrderText: function (status, statusText, mode) {

			if (mode === "display") {

				if (statusText === "Signed - Not delivered") {
					return true;
				} else if (status) {
					if (status === "C" || status === "P" || status === "D") {
						return true;
					}
				}

			} else {
				return false;
			}

		},
		/* 
		Suman : R28 184418: Added
		status === 'Sent/ No Auth' and  || status === 'Signed - Not delivered/No Auth'
		
		
		*/

		authenabl: function (authenab) {

			if (authenab === 'Sent/ No Auth' || authenab === 'Signed - Not delivered/ No Auth') return false;

			else return true;
		},
		docuVisible: function (status) {
			if (status) {
				//var oStatus = status.toLowerCase();
				if (status === "Sent" || status === "Sent/Declined" || status === "Delivered" || status === "Signed - Not delivered" || status ===
					"Sent/ No Auth" || status === "Signed - Not delivered/ No Auth") {
					return false;
				} else if (status === "Completed" || status === "Paper signature") {
					return true;
				}

			} else {
				return true;
			}
		},
		/* 
		Suman : R28 184418: Added
		status === 'Sent/ No Auth' and  || status === 'Signed - Not delivered/No Auth'
		
		
		*/
		docuVisibleLink: function (status) {
			if (status) {
				//var oStatus = status.toLowerCase();
				if (status === "Sent" || status === "Sent/Declined" || status === "Delivered" || status === "Signed - Not delivered" || status ===
					"Sent/ No Auth" || status === "Signed - Not delivered/ No Auth") {
					return true;
				} else if (status === "Completed" || status === "Paper signature") {
					return false;
				}

			} else {
				return false;
			}
		},
		validEmail: function (email) {
			if (email.length === 0 || email.match(/(\d{0}|NOEMAIL)@NOEMAIL.COM/ig)) {
				return false;
			} else {
				return true;
			}
		},
		accommodationValue: function (sDocType, sValue, sOrdtyRsn) {
			// if (sDocNumber.startsWith("6")) {
			if (sDocType === "ZCR" && (sOrdtyRsn === "21" || sOrdtyRsn === "20")) {
				return "-" + sValue;
			} else {
				return " " + sValue;
			}
		},
		concessionValue: function (sDocType, sValue, sOrdtyRsn) {
			// if (sDocType === "ZDR" || sDocType === "ZCR") {
			if (sDocType === "ZCR" && (sOrdtyRsn === "20" || sOrdtyRsn === "21")) {
				return "-" + sValue;
			} else {
				return " " + sValue;
			}
		},

		//Suman: Unshipment #215699 Un-Shipment Pre-delivery
		dateDisplayFormatPattern: function (d3) {
			//  12/29/2000

			if (!d3 || d3 === undefined) {
				return "";
			}
			var oDateFormat = DateFormat.getDateInstance({
				scale: "medium",
				pattern: "MM/dd/yyyy",
				UTC: true

			});
			var finaldate = oDateFormat.format(new Date(d3));

			return finaldate;

		},

		/*	formattopositivecurrency1: function (sVal , mop) {
				
			if (sVal === '') {

					if (mop === 'Net Value') return '$ 0.00'

					else return "";

				} else {

					if (sVal && sVal.toString().trim() !== "") {

						sVal = parseFloat(sVal.toString().trim().replace(" ", ""));

						if (sVal < 0) {

							sVal = Math.abs(parseFloat(sVal.toString().trim().replace(" ", "")));

							return "-$ " + sVal.toString();

						}

						return "$ " + sVal.toString();

					}

					return sVal;

				}

			},
			
			formattopositivecurrency2: function (sVal, mop) {
				

				if (sVal === '') {

					if (mop === 'Net Value') return '$ 0.00'

					else return "";

				} else {

					if (sVal && sVal.toString().trim() !== "") {

						sVal = parseFloat(sVal.toString().trim().replace(" ", ""));

						if (sVal < 0) {

							sVal = Math.abs(parseFloat(sVal.toString().trim().replace(" ", "")));

							return "-$ " + sVal.toString();

						}

						return "$ " + sVal.toString();

					}

					return sVal;

				}

			},
	
		formattopositivecurrency3: function (sVal) {
			
			if (sVal && sVal.toString().trim() !== "") {
				sVal = parseFloat(sVal.toString().trim().replace(" ", ""));
				if (sVal < 0) {
					sVal = Math.abs(parseFloat(sVal.toString().trim().replace(" ", "")));
					return "-$ " + sVal.toString();
				}
				return "$ " + sVal.toString();
			}
			return sVal;
		}*/
	};
});