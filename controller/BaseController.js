sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/UIComponent",
	"com/bobs/BobBazaar/model/Profanity",
	"sap/m/library",
	"sap/m/MessageBox",
	"/sap/m/MessageToast",
	'sap/m/Dialog',
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Sorter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/core/util/Export",
	"sap/ui/core/util/ExportTypeCSV",
	"sap/ui/core/format/DateFormat"
], function (Controller, UIComponent, ProfanityCheck, mobileLibrary, MessageBox, MessageToast, Dialog, JSONModel, Sorter, Filter,
	FilterOperator, Export,
	ExportTypeCSV, DateFormat) {
	"use strict";

	// shortcut for sap.m.URLHelper
	var URLHelper = mobileLibrary.URLHelper;

	return Controller.extend("com.bobs.BobBazaar.controller.BaseController", {
		/**
		 * Convenience method for accessing the router.
		 * @public
		 * @returns {sap.ui.core.routing.Router} the router for this component
		 */
		checkProfanity: function (sText) {
			return ProfanityCheck.Check(sText);
		},
		getRouter: function () {
			return UIComponent.getRouterFor(this);
		},
		//#172651# Added for Delivery Status Check - Krishnakant - 05-10-2023 - Start
		_checkDeliveryStatus: function (sDocType, sShippingPoint, sDelNo) {

			// orderType="ZZ11";
			// sDelNo ='84003076';
			if (sap.ushell.Container.getLogonSystem().getName() === "EF1") {
				var delStatusCheckUrl1 = "https://bd.dispatchtrack.com/service-orders/"; //PRD
				var delStatusCheckUrl2 = "https://bdservice.dispatchtrack.com/service-orders/"; //PRD
			} else {
				var delStatusCheckUrl1 = "https://bd-deliverytest.dispatchtrack.com/service-orders/"; //Test
				var delStatusCheckUrl2 = "https://bdservicetest.dispatchtrack.com/service-orders/"; //Test
			}
			if ((sDocType === "LF" && sShippingPoint === "ZZ01") || (sDocType === "ZOTB" && sShippingPoint === "ZZ01")) {
				window.open(delStatusCheckUrl1 + this._padWithZero(sDelNo, 10), "_blank");
			} else if (sDocType === "ZF1" && sShippingPoint === "ZZ11") {
				window.open(delStatusCheckUrl1 + this._padWithZero(sDelNo, 10), "_blank");
			} else if (sDocType === "ZF" && sShippingPoint === "ZZ06") {
				window.open(delStatusCheckUrl2 + this._padWithZero(sDelNo, 10), "_blank");
			} else {
				MessageToast.show("Delivery number is not valid for DispatchTrack.")
			}
		},
		_padWithZero: function (delNo, width) {
			var z = '0';
			var n = delNo;
			return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
		},
		//#172651# Added for Delivery Status Check - Krishnakant - 05-10-2023 - End
		showErrorMessage: function (message, callBack) {
			if (message.trim() !== "") {
				var messageErrorDialog = new sap.m.Dialog({
					title: 'Message',
					type: 'Message',
					state: 'Error',
					content: new sap.m.Text({
						text: message
					}),
					beginButton: new sap.m.Button({
						text: 'OK',
						press: function () {
							messageErrorDialog.close();
							if (callBack) {
								callBack();
							}
						}
					}),
					afterClose: function () {
						messageErrorDialog.destroy();
					}
				});
				messageErrorDialog.open();
			} else {
				if (callBack) {
					callBack();
				}
			}
		},

		showSuccessMessage: function (message) {
			var messageErrorDialog = new sap.m.Dialog({
				title: 'UPDATED',
				type: 'Message',
				state: 'Success',
				content: new sap.m.Text({
					text: message
				}),
				beginButton: new sap.m.Button({
					text: 'OK',
					press: function () {
						messageErrorDialog.close();
					}
				}),
				afterClose: function () {
					messageErrorDialog.destroy();
				}
			});
			messageErrorDialog.open();
		},
		onMessageWarningDialogPress: function (sMessage) {
			var dialog = new sap.m.Dialog({
				title: 'Warning',
				type: 'Message',
				state: 'Warning',
				content: new sap.m.Text({
					text: sMessage
				}),
				beginButton: new sap.m.Button({
					text: 'OK',
					press: function () {
						dialog.close();
					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});

			dialog.open();
		},
		onMessageSuccessDialogPress: function (sMessage, callBack) {
			if (sMessage.trim() !== "") {
				var dialog = new sap.m.Dialog({
					title: 'Success',
					type: 'Message',
					state: 'Success',
					content: new sap.m.Text({
						text: sMessage
					}),
					beginButton: new sap.m.Button({
						text: 'OK',
						press: function () {
							dialog.close();
							if (callBack) {
								callBack();
							}
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});

				dialog.open();
			} else {
				if (callBack) {
					callBack();
				}
			}
		},

		//SR 98030 - change card authorization failure message - chornigold - 7/21/2021
		onMessageErrorDialogPress: function (sMessage, callBack) {
			if (sMessage.trim() !== "") {
				var dialog = new sap.m.Dialog({
					title: 'Error',
					type: 'Message',
					state: 'Error',
					content: new sap.m.Text({
						text: sMessage
					}),
					beginButton: new sap.m.Button({
						text: 'OK',
						press: function () {
							dialog.close();
							if (callBack) {
								callBack();
							}
						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});

				dialog.open();
			} else {
				if (callBack) {
					callBack();
				}
			}
		},

		/**
		 * Convenience method for getting the view model by name.
		 * @public
		 * @param {string} [sName] the model name
		 * @returns {sap.ui.model.Model} the model instance
		 */
		getModel: function (sName) {
			return this.getView().getModel(sName);
		},

		/**
		 * Convenience method for setting the view model.
		 * @public
		 * @param {sap.ui.model.Model} oModel the model instance
		 * @param {string} sName the model name
		 * @returns {sap.ui.mvc.View} the view instance
		 */
		setModel: function (oModel, sName) {
			return this.getView().setModel(oModel, sName);
		},

		/**
		 * Getter for the resource bundle.
		 * @public
		 * @returns {sap.ui.model.resource.ResourceModel} the resourceModel of the component
		 */
		getResourceBundle: function () {
			return this.getOwnerComponent().getModel("i18n").getResourceBundle();
		},

		/**
		 * Event handler when the share by E-Mail button has been clicked
		 * @public
		 */
		onShareEmailPress: function () {
			var oViewModel = (this.getModel("objectView") || this.getModel("worklistView"));
			URLHelper.triggerEmail(
				null,
				oViewModel.getProperty("/shareSendEmailSubject"),
				oViewModel.getProperty("/shareSendEmailMessage")
			);
		},
		// 		_showMessageBox: function (type, message, title, arg1, arg2) {
		// 	var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
		// 	MessageBox.show(this.getResourceBundle().getText(message, arg1), {
		// 		title: type,
		// 		type: type,
		// 			details: this.getResourceBundle().getText(message, arg1),
		// 		styleClass: bCompact ? "sapUiSizeCompact" : "",
		// 		contentWidth: "100px"
		// 	});
		// },
		_showMessageBox: function (type, message, title, arg1, arg2) {
			var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
			var dialog = new Dialog({
				title: type,
				type: 'Message',
				state: type,
				showHeader: false,
				content: new sap.m.Image({
					src: "https://assets.rappler.com/EA543A76B7EF452089CF34F513AE3A9C/img/97913E2F722544C78114CF1928AA1B37/20181118-facebook-news-feed-outage.jpg",
					press: function () {
						window.location.reload();
					}
				}),
				styleClass: bCompact ? "sapUiSizeCompact" : "",
				beginButton: new sap.m.Button({
					text: 'Refresh',
					press: function () {
						window.location.reload();
					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});

			// dialog.open();
		},
		_showMessageToast: function (type, message, arg1, arg2) {

		},
		convertDateTZ: function (oDate) {
			if (oDate) {
				return new Date(sap.ui.core.format.DateFormat.getDateTimeInstance({
					UTC: true
				}).format(oDate));
			}
		},
		//SR 184013 - Store Selection for Credit Card MOP - chornigold - 7/27/2023
		showStorePopup: function (sStore, sStoreName, sMode) {
			if (!this.StorePopup) {
				this.StorePopup = sap.ui.xmlfragment("Store", "com.bobs.BobBazaar.fragments.Store", this);
				// this.StorePopup.addStyleClass("sapUiSizeCompact");
				this.getView().addDependent(this.StorePopup);
			}
			if (this.getModel("Header").getProperty("/Refuser").startsWith("FL")) {
				var oViewModel = new sap.ui.model.json.JSONModel({
					StoreNumber: "",
					StoreName: ""
				});
			} else {
				var oViewModel = new sap.ui.model.json.JSONModel({
					StoreNumber: sStore ? sStore.toString() : "",
					StoreName: sStoreName ? sStoreName.toString() : ""
				});
			}
			if (sMode === "Bolt") {
				oViewModel.setProperty("/Mode", "Bolt");
			}
			this.StorePopup.setModel(oViewModel);
			this.StorePopup.open();
		},
		submitStore: function (oEvent) {
			var StoreNumber = this.StorePopup.getModel().getProperty("/StoreNumber"),
				sStoreName = this.StorePopup.getModel().getProperty("/StoreName"),
				//SR 184013 - Store Selection for Credit Card MOP - chornigold - 7/27/2023
				sMode = this.StorePopup.getModel().getProperty("/Mode");
			if (StoreNumber.trim() !== "") {
				if (sMode === "Bolt") {
					//call bolt device function with the store 
					this.getBoltDeviceSetDD(StoreNumber);
					//show it on the view somewhere
					this.getView().byId("boltStore").setText(sStoreName);
					//SR 201207 - fix store payent device selection functionality - chornigold - 10/16/2023
					this.getModel("Payments").setProperty("/CCStore", StoreNumber);
					//SR 208066
					this.getModel("Payments").setProperty("/CCBoltDevice", "");
					this.StorePopup.close();
				} else {
					//Comment: Commenting below code (line 1/2) not to update the store in model - Krishnakant - 10/13/2023 - Start
					//SR 137330 - change the source of the store data - chornigold - 5/9/2022
					this.getView().getModel("Header").setProperty("/Store", StoreNumber); //Line1
					// this.getView().getModel("OD").setProperty("/Store", StoreNumber);
					//SR ????? - bob boost store details - chornigold - 7/26/2022
					this.getModel("Header").setProperty("/StoreName", sStoreName.split(" [")[0]); //Line2
					//Comment: Commenting below code not to update the store in model - Krishnakant - 10/13/2023 - End

					if (this.getPaymentSet) {
						if (this.getView().getModel("OD")) {
							var oData = this.getView().getModel("OD").getProperty("/");
							this.getPaymentSet(oData.Payments.results);
						}
					}
					//SR 102943 - take withs - floater with no default store? - chornigold - 6/8/2022
					if (this.getModel("takeWithStoreList")) {
						this.getModel("takeWithStoreList").setData([{
							"STORE": StoreNumber,
							"STORE_NAME": sStoreName.split(" [")[0]
						}]);
						if (this.getView().byId("takeWithStoreInput")) {
							this.getView().byId("takeWithStoreInput").setSelectedKey(StoreNumber);
						}
					}
					this.StorePopup.close();
					if (this.storeFnSuccess) {
						this.storeFnSuccess();
						this.storeFnSuccess = null;
					}
				}
			} else {
				sap.m.MessageToast.show("Please select Store");
			}
		},
		getStoreList: function (fnSuccess, sStore, sStoreName) {
			this.storeFnSuccess = fnSuccess;
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;

			oZFIO_ORDER_SRVModel.read("/StoreListSet", {
				success: function (oData) {
					var oDataModel = new sap.ui.model.json.JSONModel(oData.results);
					oDataModel.setSizeLimit(500);
					that.getView().setModel(oDataModel, "StoreListDD");
					that.showStorePopup(sStore, sStoreName);
				},
				error: function (eResponse) {}
			});
		},
		StoreSelect: function (oEvent) {
			if (oEvent.getSource().getSelectedKey() !== "") {
				oEvent.getSource().setValueState("None");
				this.getView().getModel("Header").setProperty("/StoreName", oEvent.getSource().getSelectedItem().getText().split(" [")[0]);
				this.getView().getModel("Header").setProperty("/StoreNumber", oEvent.getSource().getSelectedKey());

				this.validStore = true;
				if (this.validCustomer && this.validOrderType && this.validOrderNumber && this.validStore) {
					if (this.getView().byId("idCreateButton")) {
						this.getView().byId("idCreateButton").setEnabled(true);
					}
				}
			} else {
				oEvent.getSource().setValueState("Error");
				this.validStore = false;
				this.getView().getModel("Header").setProperty("/StoreName", "");
				this.getView().getModel("Header").setProperty("/StoreNumber", "");
				if (this.getView().byId("idCreateButton")) {
					this.getView().byId("idCreateButton").setEnabled(false);
				}
			}
		},
		formatNumber: function (oEvent) {
			var s = oEvent.getSource().getValue();
			oEvent.getSource().setValue(s.replace(/[^0-9.]+/g, ""));
		},

		validateEmail: function (email, callBack) {
			var oModel = this.getModel("customerModel");
			oModel.callFunction("/CheckEmail", {
				method: "GET",
				urlParameters: {
					"EMail": email,
					"Check": "" //SCHINDAM
				},
				success: function (oData) {
					if (oData.CheckEmail.Valid === "X") {
						callBack(true);
					} else {
						sap.m.MessageToast.show("Error: " + oData.CheckEmail.Message);
						callBack(false);
					}
				},
				error: function (oResponse) {
					callBack(false);
				}
			});
		},

		validateEmailBE: function (email, callBack) {
			var oModel = this.getModel("customerModel");
			oModel.callFunction("/CheckEmail", {
				method: "GET",
				urlParameters: {
					"EMail": email,
					"Check": "" //SCHINDAM
				},
				success: function (oData) {
					if (oData.CheckEmail.Valid === "X") {
						callBack(true);
					} else {
						sap.m.MessageToast.show("Error: " + oData.CheckEmail.Message);
						callBack(false);
					}
				},
				error: function (oResponse) {
					callBack(false);
				}
			});
		},

		initializeCounter: function () {
			this.sendEmailCount = 0;

		},

		onActionsPress: function (oEvent) {
			var oButton = oEvent.getSource();
			// create action sheet only once
			if (!this._actionSheet) {
				this._actionSheet = sap.ui.xmlfragment(
					"com.bobs.BobBazaar.fragments.DocuSign",
					this
				);
				this.getView().addDependent(this._actionSheet);
			}
			this._actionSheet.openBy(oButton);
		},

		onDocEmailPress: function (oEvent) {

			if (!this._oDocEmailDailog) {
				this._oDocEmailDailog = sap.ui.xmlfragment("com.bobs.BobBazaar.fragments.DocuSignEmail", this);
				this.getView().addDependent(this._oDocEmailDailog);
				jQuery.sap.syncStyleClass("sapUiSizeCozy", this.getView(), this._oDocEmailDailog);
			}

			this._oDocEmailDailog.open();

		},
		closeDocEmailDialog: function (oEvent) {
			this._oDocEmailDailog.close();

		},

		//SR 54310 - chornigold - 1/8/21
		onSendMailPrintPress: function (oEvent) {
			if (this.sendEmailCount < 3) {
				this.sendEmailCount++;
				var oModel = this.getView().getModel("ZFIO_ORDER_SRV"),
					that = this,
					oReceipt = this.getView().getModel("SalesReceiptData").getProperty("/");
				var email = oReceipt.Email;
				if (!this.validateEmail(email)) {
					return;
				}
				this.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", true);
				that.getView().setBusy(true);
				oModel.callFunction("/SendEmail", {
					method: "POST",
					urlParameters: {
						"DocNumber": oReceipt.DocNumber,
						"Pdf": oReceipt.SalesReceipt,
						"Email": email,
						"DeliveryMethod": "",
						"Phone": "",
						"Country": "US",
						"CustomerName": oReceipt.CustomerName,
						"ResendEmail": "", //oReceipt.DsignEmail,
						"ResendMethod": "" //oReceipt.DsignResend
					},
					success: function (oData) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);
						sap.m.MessageToast.show("Mail Sent");
						var win = window.open();
						win.document.write('<iframe src="data:application/pdf;base64, ' + that.getView().getModel("SalesReceiptData").getProperty(
								"/SalesReceipt") +
							'" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>'
						);
						win.document.title = "Sales Receipt for Order: " + that.getView().getModel("SalesReceiptData").getProperty("/DocNumber");
						if (oReceipt.DocNumber) {
							that.getRouter().navTo("OrderDetails", {
								objectId: oReceipt.DocNumber,
								allowRefresh: "X"
							});
						}
					},
					error: function (eResponse) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);
						sap.m.MessageToast.show("ERROR: " + JSON.parse(eResponse.responseText).error.message.value);
					}
				});

			} else {
				sap.m.MessageToast.show("This email cannot be sent.You can only send three emails from this screen and that limit has been met");
			}

		},

		onSendMailPressROD: function (oReceipt, ROD, dialog, counter, sEmail) {

			if (counter < 2) {
				var oModel = this.getView().getModel("ZFIO_ORDER_SRV"),
					that = this;
				var email = ROD.DsignEmail;
				if (sEmail !== undefined || sEmail !== "") {
					email = sEmail;
				}

				that.getView().setBusy(true);
				oModel.callFunction("/SendEmail", {
					method: "POST",
					urlParameters: {
						"DocNumber": ROD.DocNumber,
						"Pdf": oReceipt,
						"Email": email,
						"DeliveryMethod": "",
						"Phone": "",
						"Country": "US",
						"CustomerName": ROD.CustomerName,
						"ResendEmail": "", //oReceipt.DsignEmail,
						"ResendMethod": "" //oReceipt.DsignResend
					},

					success: function (oData) {
						that.getView().setBusy(false);
						sap.m.MessageToast.show("Mail Sent", {
							duration: 2000,
							onClose: function () {
								if (dialog) {
									dialog.close();
								}
								var searchObj = {
									Search: {
										Tab: "search",
										OrderNumber: ROD.DocNumber
									}
								};
								that.getRouter().navTo("SearchOrder", searchObj, true);
							}
						});

					},
					error: function (eResponse) {
						that.getView().setBusy(false);
						sap.m.MessageToast.show("ERROR: " + JSON.parse(eResponse.responseText).error.message.value);
					}
				});

			} else {
				sap.m.MessageToast.show("This email cannot be sent.You can only send one email from this screen and that limit has been met");
			}

		},

		onSendMailPress: function (oEvent) {
			var dlmethod;
			if (oEvent.getSource().sId === "docsign") {
				dlmethod = "03";
			} else {
				dlmethod = "";
			}
			if (this.sendEmailCount < 3) {
				this.sendEmailCount++;
				var oModel = this.getView().getModel("ZFIO_ORDER_SRV"),
					that = this,
					oReceipt = this.getView().getModel("SalesReceiptData").getProperty("/");
				this.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", true);
				var email = oReceipt.Email;
				if (!this.validateEmail(email)) {
					return;
				}
				that.getView().setBusy(true);
				oModel.callFunction("/SendEmail", {
					method: "POST",
					urlParameters: {
						"DocNumber": oReceipt.DocNumber,
						"Pdf": oReceipt.SalesReceipt,
						"Email": email,
						"DeliveryMethod": dlmethod,
						"Phone": "",
						"Country": "US",
						"CustomerName": oReceipt.CustomerName,
						"ResendEmail": "", //oReceipt.DsignEmail,
						"ResendMethod": "" //oReceipt.DsignResend
					},

					success: function (oData) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);
						var sUrl = oData.SendEmail.Url;
						if (sUrl !== "") {
							window.open(sUrl, "_blank");
						} else {
							sap.m.MessageToast.show("Mail Sent");
						}
						if (oReceipt.DocNumber) {
							that.getRouter().navTo("OrderDetails", {
								objectId: oReceipt.DocNumber,
								allowRefresh: "X"
							});
						}

					},
					error: function (eResponse) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);
						sap.m.MessageToast.show("ERROR: " + JSON.parse(eResponse.responseText).error.message.value);
					}
				});

			} else {
				sap.m.MessageToast.show("This email cannot be sent.You can only send three emails from this screen and that limit has been met");
			}
			this.closeDocEmailDialog();
		},
		onDocuSignPress: function (oEvent) {
			if (this.sendEmailCount < 3) {
				this.sendEmailCount++;
				var oModel = this.getView().getModel("ZFIO_ORDER_SRV"),
					that = this,
					oReceipt = this.getView().getModel("SalesReceiptData").getProperty("/");
				this.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", true);
				var email = oReceipt.Email;
				if (!this.validateEmail(email)) {
					return;
				}
				that.getView().setBusy(true);
				oModel.callFunction("/SendEmail", {
					method: "POST",
					urlParameters: {
						"DocNumber": oReceipt.DocNumber,
						"Pdf": oReceipt.SalesReceipt,
						"Email": email,
						"DeliveryMethod": "01",
						"Phone": "",
						"Country": "US",
						"CustomerName": oReceipt.CustomerName,
						"ResendEmail": oReceipt.DsignEmail,
						"ResendMethod": oReceipt.DsignResend
					},
					success: function (oData) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);

						var sUrl = oData.SendEmail.Url;
						if (sUrl !== "") {
							window.open(sUrl, "_blank");
						} else {
							sap.m.MessageToast.show("Mail Sent");
						}
						if (oReceipt.DocNumber) {
							that.getRouter().navTo("OrderDetails", {
								objectId: oReceipt.DocNumber,
								allowRefresh: "X"
							});
						}

					},
					error: function (eResponse) {
						that.getView().setBusy(false);
						that.getView().getModel("SalesReceiptData").setProperty("/SendingEmail", false);
						sap.m.MessageToast.show("ERROR: " + JSON.parse(eResponse.responseText).error.message.value);
					}
				});

			} else {
				sap.m.MessageToast.show("This email cannot be sent.You can only send three emails from this screen and that limit has been met");
			}
			//this.closeDocEmailDialog();
		},

		onChangeMailPress: function (oEvent) {
			var oViewModel = this.getModel("receiptModel");
			var oReceipt = this.getView().getModel("SalesReceiptData").getProperty("/"),
				sOrder = oReceipt.DocNumber;
			var oCModel = this.getModel("customerModel");
			var email = oReceipt.Email,
				sKunnr = oReceipt.CustomerNum;

			if (!this.validateEmail(email)) {
				return;
			}
			var that = this;
			//if(oDModel.getProperty("/DsignEmail") !== ""){
			if (email !== "") {
				sap.ui.core.BusyIndicator.show();
				oCModel.callFunction("/UpdateEmail", {
					method: "GET",
					urlParameters: {
						"Customer": sKunnr,
						"Email": email,
						"DocuSign": true,
						"SalesOrder": sOrder
					},
					success: function (oData) {
						sap.ui.core.BusyIndicator.hide();
						if (oData.UpdateEmail.Message) {
							MessageToast.show(oData.UpdateEmail.Message);
						}
						if (oReceipt.DocNumber) {
							that.getRouter().navTo("OrderDetails", {
								objectId: oReceipt.DocNumber,
								allowRefresh: "X"
							});
						}
						that._oDocEmailChangeDailog.close();

					},
					error: function (oResponse) {
						sap.ui.core.BusyIndicator.hide();
						that._showMessageBox("Error", "dataFetchError", "", "Error", "");
					}
				});

			} else {
				MessageToast.show("Please enter email address");
			}

		},

		onDocEmailChangePress: function (oEvent) {

			if (!this._oDocEmailChangeDailog) {
				this._oDocEmailChangeDailog = sap.ui.xmlfragment("com.bobs.BobBazaar.fragments.DocuSignChangeEmail", this);
				this.getView().addDependent(this._oDocEmailChangeDailog);
				jQuery.sap.syncStyleClass("sapUiSizeCozy", this.getView(), this._oDocEmailChangeDailog);
			}

			this._oDocEmailChangeDailog.open();

		},
		closeDocEmailChangeDialog: function (oEvent) {
			this._oDocEmailChangeDailog.close();

		},

		onPrintPress: function () {
			var win = window.open();
			win.document.write('<iframe src="data:application/pdf;base64, ' + this.getView().getModel("SalesReceiptData").getProperty(
					"/SalesReceipt") +
				'" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>'
			);
			win.document.title = "Sales Receipt for Order: " + this.getView().getModel("SalesReceiptData").getProperty("/DocNumber");
			var that = this,
				oReceipt = this.getView().getModel("SalesReceiptData").getProperty("/");
			if (oReceipt.DocNumber) {
				that.getRouter().navTo("OrderDetails", {
					objectId: oReceipt.DocNumber,
					allowRefresh: "X"
				});
			}
		},
		//Enable Softstate in Order Crate and Change&nbsp;
		enableSoftState: function (oModelName) {
			var that = this;
			jQuery.ajax({
				type: 'GET',
				dataType: "json",
				url: "/sap/opu/odata/sap/" + oModelName + "/SoftstateMaintain?Ivdisable=false",
				success: function (oData) {
					that.getView().setBusy(false);
				},
				async: false,
				error: function (oData) {
					that.getView().setBusy(false);
				}
			});

			/*var oModel = this.getModel(oModelName);
			oModel.callFunction("/SoftstateMaintain", {
				method: "GET",
				urlParameters: {
					"Ivdisable": false
				},
				success: function (oData) {
					that.getView().setBusy(false);
				},
				error: function (oResponse) {
					that.getView().setBusy(false);
				}
			});*/
		},
		//Disable Softstate in Order Crate and Change&nbsp;
		disableSoftState: function (oModelName) {
			var that = this;
			jQuery.ajax({
				type: 'GET',
				dataType: "json",
				url: "/sap/opu/odata/sap/" + oModelName + "/SoftstateMaintain?Ivdisable=true",
				success: function (oData) {
					that.getView().setBusy(false);
				},
				async: false,
				error: function (oData) {
					that.getView().setBusy(false);
				}
			});
			/*var oModel = this.getModel(oModelName);
			oModel.callFunction("/SoftstateMaintain", {
				method: "GET",
				urlParameters: {
					"Ivdisable": true
				},
				success: function (oData) {
					that.getView().setBusy(true);

				},
				error: function (oResponse) {
					that.getView().setBusy(false);
				}
			});*/
		},
		/***************** ~ORDER METHODS~ *******************/
		//Item level Goof set
		setItemGoof: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("OD").getPath();
			if (oEvent.getSource().getSelected()) {
				this.getView().getModel("OD").setProperty(sPath + "/GoofVtext", "Y");
			} else {
				this.getView().getModel("OD").setProperty(sPath + "/GoofVtext", "N");
			}
			var selectedItem = this.getView().getModel("OD").getProperty(sPath);
			if (selectedItem.SalessetHdr === 'X') {
				var Item = this.getView().getModel("OD").getProperty("/Item/results");
				for (var i = 0; i < Item.length; i++) {
					if (parseInt(Item[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
						if (oEvent.getSource().getSelected()) {
							this.getView().getModel("OD").setProperty("/Item/results/" + i + "/GoofVtext", "Y");
						} else {
							this.getView().getModel("OD").setProperty("/Item/results/" + i + "/GoofVtext", "N");
						}
					}
				}
			}
			if (this.updateOrder) {
				this.updateOrder(true);
			} else if (this.postOrder) {
				this.postOrder(true);
			}
		},
		//Set Goof All
		setAllGoof: function (oEvent) {
			var isUpdated = false;
			var Item = this.getView().getModel("OD").getProperty("/Item/results");
			for (var i = 0; i < Item.length; i++) {
				var sPath = "/Item/results/" + i;
				if (this.getView().getModel("OD").getProperty(sPath).EditGoofProof === "X") {
					if (this.getView().getModel("OD").getProperty(sPath).ItemStatus === "") {
						isUpdated = true;
						if (oEvent.getSource().getSelected()) {
							this.getView().getModel("OD").setProperty(sPath + "/GoofVtext", "Y");
						} else {
							this.getView().getModel("OD").setProperty(sPath + "/GoofVtext", "N");
						}
					}
				}
			}
			if (isUpdated) {
				if (this.updateOrder) {
					this.updateOrder(true);
				} else if (this.postOrder) {
					this.postOrder(true);
				}
			}
		},
		/*Order Schedule (Used in Change Order, Create Order & ROP Create)*/
		Schedule: function () {
			var OD = this.getView().getModel("OD").getProperty("/");
			/*Begin of changes by apaleru for Return Calender ZRE on 06/02/2020 for ticket #29433*/
			if (OD.OrderType === "ZRE" || (OD.RefdocCat === "H")) {
				this.getView().setModel(new JSONModel(jQuery.sap.getModulePath("com.bobs.BobBazaar", "/model/calTypesReturn.json")), "calTypeModel");
			} else {
				this.getView().setModel(new JSONModel(jQuery.sap.getModulePath("com.bobs.BobBazaar", "/model/calTypes.json")), "calTypeModel");
			}
			/*End of changes by apaleru on 06/02/2020 for ticket #29433*/
			//SR 140420 - Bobtastic Morning Service - chornigold - 8/5/2022
			if (OD.OrderType === "ZSV" || OD.OrderType === "ZSVB") {
				var model = {
					"calTypes": [{
						"description": "Regular Delivery",
						"key": "RD"
					}, {
						"description": "Early AM Service",
						"key": "EMS"
					}]
				};
				this.getView().setModel(new JSONModel(model), "calTypeModel");
			}
			//End SR 140420
			//SR 27034 - enable customer pickup scheduling - add third calendar type cpu - chornigold 1/12/2022
			var aSelectedItems = this.getSelectedForDateSchedule();
			for (var i = 0; i < aSelectedItems.length; i++) {
				var oItem = this.getModel("OD").getProperty(aSelectedItems[i].getBindingContextPath());
				if (oItem.SalessetHdr !== "X" && oItem.ShipPoint === "ZZ04") {
					var model = {
						"calTypes": [{
							"description": "Customer Pickup",
							"key": "CPU"
						}]
					};
					this.getView().setModel(new JSONModel(model), "calTypeModel");
					break;
				}
			}
			//End SR 27034
			if (this._oSchedule) {
				this._oSchedule.destroy();
			}
			this._oSchedule = sap.ui.xmlfragment("Schedule", "com.bobs.BobBazaar.fragments.Schedule", this);
			this.getView().addDependent(this._oSchedule);

			var Items = this.getSelectedForSchedule();
			if (Items.length > 0) {
				this.getSchedulingDate();
			} else {
				var Items = this.getView().byId("idOrdersTable").getSelectedItems();
				if (Items.length > 0) {
					sap.m.MessageToast.show("Selected Item(s) not allowed to Schedule");
				} else {
					sap.m.MessageToast.show("Please Select Item to Schedule");
				}
			}

		},
		closeSchedule: function () {
			//SR 157768 - Routing Add-on Process - chornigold - 11/11/2022 
			if (this.getModel("QLCCodeModel")) {
				this.getModel("QLCCodeModel").setProperty("/SelectedKey", "")
			}
			this._oSchedule.close();
			this._oSchedule.destroy();
		},
		submitSchedule: function (oEvent) {
			var Items = this.getSelectedForDateSchedule(),
				// 			var DateType = "Scheduled",
				//SR 27034 - chornigold - enable customer pikcup scheduling - 1/10/2022
				DateType = "",
				Zzonetype, Zzonename,
				DateValue = oEvent.getSource().getSelectedDates()[0].getStartDate(),
				valid = false,
				bLock = false,
				specialDates = $.extend(true, [], this._oSchedule.getModel("Schedule").getProperty("/specialDates")),
				selectedSpecialDates = null,
				bOOZ = false;

			//--------------(Begin) Code Commented By Narendra Valiveti (03/03/2020)-----------//
			// 			for (var i = 0; i < specialDates.length; i++) {
			// 				var sDate = this.convertDateTZ(specialDates[i].ZdeliveryDate);
			// 				if (sDate.getDate() === DateValue.getDate() &&
			// 					sDate.getMonth() === DateValue.getMonth() &&
			// 					sDate.getYear() === DateValue.getYear()) {
			// 					valid = true;
			// 					Zzonetype = specialDates[i].Zzonetype;
			// 					Zzonename = specialDates[i].Zzonename;
			// 					selectedSpecialDates = specialDates[i];
			// 					this.setLockonStops(specialDates[i]);
			// 					break;
			// 				}
			// 			}	
			//--------------(End) Code Commented By Narendra Valiveti (03/03/2020)-----------//

			//--------------Begin Of Code By Narendra Valiveti (03/03/2020)-----------//
			// 			var sDelCat = oEvent.getSource().getParent().getItems()[1].getSelectedItem().getKey();
			var sDelCat = sap.ui.getCore().byId("Schedule--delCatSel").getSelectedItem().getKey();
			// SR 172658 - Customer Pickup Verbiage - chornigold - 5/17/2023
			//add a field to the _oSchedule schedule model to verify if we confirmed or not
			if (sDelCat === "CPU" && !this._oSchedule.getModel("Schedule").getProperty("/CPUConfirmed")) {
				this.oSource = oEvent.getSource();
				MessageBox.alert(
					"Once your merchandise is available for pickup, you will receive an email to schedule a pickup appointment. The date we set today is NOT the pickup appointment. It is the estimated date we will transfer the merchandise from the distribution center.", {
						title: "Customer Pickup Details - What's Next?",
						actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
						onClose: function (sAction) {
							if (sAction === sap.m.MessageBox.Action.OK) {
								//set property /CPUCOnfirmed to true, recall this method
								this._oSchedule.getModel("Schedule").setProperty("/CPUConfirmed", true);
								this.oSource.fireSelect();
							} else {
								return;
							}
						}.bind(this)
					});
				return;
			}
			//End SR 172658
			for (var i = 0; i < specialDates.length; i++) {
				var sDate = this.convertDateTZ(specialDates[i].ZdeliveryDate);
				//SR 157768 - Routing Add On Process - chornigold - 11/8/2022
				//added check to enable RAP dates (or operator for zdelcat) - && specialDates[i].Zdelcat === sDelCat
				if (sDate.getDate() === DateValue.getDate() &&
					sDate.getMonth() === DateValue.getMonth() &&
					sDate.getYear() === DateValue.getYear() && (specialDates[i].Zdelcat === sDelCat || (sDelCat === "RAP" && specialDates[i].RouteAddon ===
						"X")) &&
					specialDates[i].Available) {
					//valid = true;
					// SR 31534 7/8/2020 apaleru
					if (specialDates[i].Available === false) {
						valid = false;
					} else {
						valid = true;
					}
					//End SR 31534
					Zzonetype = specialDates[i].Zzonetype;
					Zzonename = specialDates[i].Zzonename;
					//SR 157768 - Routing Add On Process - chornigold - 11/8/2022
					if (sDelCat === "RAP") {
						//if out of zone flag is set, remember that
						if (specialDates[i].OutofZone === "X") {
							bOOZ = true;
						}
						//SR 27034 - chornigold - customer pick up logic - 12/13/2021
					} else if (sDelCat === "CPU") {
						this.setLockOnVolume(specialDates[i]);
					} else {
						this.setLockonStops(specialDates[i]);
					}
					//End SR 27034
					break;
				}
			}
			//--------------End Of Code By Narendra Valiveti (03/03/2020)-----------//

			if (valid) {
				// for (var i = 0; i < Items.length; i++) {
				// 	var sPath = Items[i].getBindingContext("OD").getPath();
				// 	var sShipPoint = this.getView().getModel("OD").getProperty(sPath + "/ShipPoint");
				// 	if ((sShipPoint === "ZZ0A" || sShipPoint === "ZZ0B" || sShipPoint === "ZZ06" || sShipPoint === "ZZ11") &&
				// 		this.getView().getModel("OD").getProperty(sPath + "/DelivDt") === null &&
				// 		this.getView().getModel("OD").getProperty(sPath + "/ItemStatus") === "" &&
				// 		this.getView().getModel("OD").getProperty(sPath + "/AvailDt") !== null) {
				// 		bLock = true;
				// 		this.getView().getModel("OD").setProperty(sPath + "/DateType", DateType);
				// 		this.getView().getModel("OD").setProperty(sPath + "/DateValue", DateValue);
				// 		this.getView().getModel("OD").setProperty(sPath + "/SchDt", DateValue);
				// 		this.getView().getModel("OD").setProperty(sPath + "/Zonetype", Zzonetype);
				// 		this.getView().getModel("OD").setProperty(sPath + "/Zonename", Zzonename);
				// 	}
				// }
				for (var i = 0; i < Items.length; i++) {
					var sPath = Items[i].getBindingContext("OD").getPath();
					var saleSet = this.getView().getModel("OD").getProperty(sPath + "/SalessetHdr"),
						//	ShipMthd = this.getView().getModel("OD").getProperty(sPath + "/ShipMthd"),
						sShipPoint = this.getView().getModel("OD").getProperty(sPath + "/ShipPoint"),
						ItmCat = this.getView().getModel("OD").getProperty(sPath + "/ItmCat"),
						SpordStatus = this.getView().getModel("OD").getProperty(sPath + "/SpordStatus"),
						DlvStatus = this.getView().getModel("OD").getProperty(sPath + "/DlvStatus");
					//SR 27034 - customer pick-up scheduling - chornigold - 1/3/2022
					if (sShipPoint === "ZZ04") {
						DateType = "ETA to store";
					} else {
						DateType = "Scheduled";
					}
					if (saleSet !== "X" && (sShipPoint === "ZZ0A" || sShipPoint === "ZZ0B" || sShipPoint === "ZZ06" || sShipPoint === "ZZ11" ||
							sShipPoint === "ZZ04") &&
						DlvStatus !== "COMPLETE") {
						//End SR 27034
						//	bLock = true;
						if (ItmCat === "ZTAB") {
							if (SpordStatus === "PGRCOMPLETE") {
								this.getView().getModel("OD").setProperty(sPath + "/DateValue", DateValue);
								this.getView().getModel("OD").setProperty(sPath + "/SchDt", DateValue);
							} else {
								this.getView().getModel("OD").setProperty(sPath + "/DateType", null);
								this.getView().getModel("OD").setProperty(sPath + "/SchDt", null);
							}

						} else {
							this.getView().getModel("OD").setProperty(sPath + "/DateValue", DateValue);
							this.getView().getModel("OD").setProperty(sPath + "/SchDt", DateValue);
						}

					} else {
						this.getView().getModel("OD").setProperty(sPath + "/DateValue", null);
						this.getView().getModel("OD").setProperty(sPath + "/SchDt", null);
						this.getView().getModel("OD").setProperty(sPath + "/Zonetype", "");
						this.getView().getModel("OD").setProperty(sPath + "/Zonename", "");
					}
					this.getView().getModel("OD").setProperty(sPath + "/DateType", DateType);
					this.getView().getModel("OD").setProperty(sPath + "/Zonetype", Zzonetype);
					this.getView().getModel("OD").setProperty(sPath + "/Zonename", Zzonename);
					//SR 157768 - Routing Add On Process - chornigold - 11/8/2022
					//set values differently if it is a routing add on process
					if (sDelCat === "RAP") {
						this.getModel("OD").setProperty(sPath + "/DateType", "Routing Add-on");
						this.getModel("OD").setProperty(sPath + "/DateValue", null);
						this.getModel("OD").setProperty(sPath + "/SchDt", null);
						this.getModel("OD").setProperty(sPath + "/Zonetype", "");
						this.getModel("OD").setProperty(sPath + "/Zonename", "");
						this.getModel("OD").setProperty(sPath + "/AddonDate", DateValue);
						this.getModel("OD").setProperty(sPath + "/AddonZzonename", Zzonename);
						this.getModel("OD").setProperty(sPath + "/AddonZzonetype", Zzonetype);
						//this.getModel("OD").setProperty(sPath + "/ShowRAP", true);
						this.getModel("OD").setProperty(sPath + "/ShowSch", false);
						if (bOOZ) {
							this.getModel("OD").setProperty(sPath + "/OutofZone", "X");
						}
					} else {
						this.getModel("OD").setProperty(sPath + "/AddonDate", null);
						this.getModel("OD").setProperty(sPath + "/AddonZzonename", "");
						this.getModel("OD").setProperty(sPath + "/AddonZzonetype", "");
						//this.getModel("OD").setProperty(sPath + "/ShowRAP", false);
						this.getModel("OD").setProperty(sPath + "/ShowSch", true);
						//SR 172658 - CPU Verbiage Changes - chornigold - 6/14/2023
						this.getModel("OD").setProperty(sPath + "/ShowAvail", false);
					}
				}
				//SR 157668 - Routing Add-on Process - chornigold - 11/16/2022
				if (this.getModel("QLCCodeModel")) {
					var oQLCModel = this.getModel("QLCCodeModel"),
						sQLCCode = oQLCModel.getProperty("/SelectedKey"),
						sQLCCodeDesc = "";
					for (var i = 0; i < oQLCModel.getProperty("/QLCCodes").length; i++) {
						if (oQLCModel.getProperty("/QLCCodes")[i].QolcReason === sQLCCode) {
							sQLCCodeDesc = oQLCModel.getProperty("/QLCCodes")[i].Vtext;
							break;
						}
					}
					this.getModel("OD").setProperty("/QolcCode", sQLCCode);
					this.getModel("OD").setProperty("/QolcCodeDesc", sQLCCodeDesc);
					this.getModel("QLCCodeModel").setProperty("/SelectedKey", "");
				}
				// if (selectedSpecialDates && bLock) {
				// 	this.setLockonStops(selectedSpecialDates);
				// }
				this._oSchedule.close();
				this._oSchedule.destroy();
			}
		},
		getSelectedForSchedule: function () {
			// var Items = this.getView().byId("idOrdersTable").getSelectedItems();
			// for (var i = 0; i < Items.length; i++) {
			// 	var sPath = Items[i].getBindingContext("OD").getPath();
			// 	//	var sShipPoint = this.getView().getModel("OD").getProperty(sPath + "/ShipPoint");
			// 	// if (this.getView().getModel("OD").getProperty(sPath + "/ItemStatus") !== "" ||
			// 	// 	(sShipPoint !== "ZZ0A" && sShipPoint !== "ZZ0B" && sShipPoint !== "ZZ06" && sShipPoint !== "ZZ11") ||
			// 	// 	this.getView().getModel("OD").getProperty(sPath + "/DelivDt") !== null) {
			// 	if (this.getModel("OD").getProperty(sPath + "/ItemStatus") === "Delivery Blocked" || this.getModel(
			// 			"OD").getProperty(sPath + "/ItemStatus") === "Item Cancelled" || this.getModel("OD").getProperty(sPath +
			// 			"/DateType") === "Completed") {
			// 		Items.splice(i, 1);
			// 		i--;
			// 	}
			// }
			var Items = [];
			if (this.getView().byId("idOrdersTable").getSelectedItems().length) {
				Items = this.getView().byId("idOrdersTable").getItems();
				for (var i = 0; i < Items.length; i++) {
					var sPath = Items[i].getBindingContext("OD").getPath();
					//	var sShipPoint = this.getView().getModel("OD").getProperty(sPath + "/ShipPoint");
					// if (this.getView().getModel("OD").getProperty(sPath + "/ItemStatus") !== "" ||
					// 	(sShipPoint !== "ZZ0A" && sShipPoint !== "ZZ0B" && sShipPoint !== "ZZ06" && sShipPoint !== "ZZ11") ||
					// 	this.getView().getModel("OD").getProperty(sPath + "/DelivDt") !== null) {
					if (this.getModel("OD").getProperty(sPath + "/ItemStatus") === "Delivery Blocked" || this.getModel(
							"OD").getProperty(sPath + "/ItemStatus") === "Item Cancelled" || this.getModel("OD").getProperty(sPath +
							"/DateType") === "Completed") {
						Items.splice(i, 1);
						i--;
					}
				}
			}

			return Items;
		},
		getSelectedForDateSchedule: function () {
			var Items = this.getView().byId("idOrdersTable").getSelectedItems();
			for (var i = 0; i < Items.length; i++) {
				var sPath = Items[i].getBindingContext("OD").getPath();

				if (this.getModel("OD").getProperty(sPath + "/ItemStatus") === "Delivery Blocked" || this.getModel(
						"OD").getProperty(sPath + "/ItemStatus") === "Item Cancelled" || this.getModel("OD").getProperty(sPath +
						"/DateType") === "Completed") {
					Items.splice(i, 1);
					i--;
				}
			}

			return Items;
		},

		setLockonStops: function (specialDates) {
			var oModel = this.getModel("ZFIO_ORDER_SRV");
			oModel.callFunction("/SetLockonStop", {
				method: "GET",
				urlParameters: {
					"Available": false,
					"TransactionType": "1",
					"ZdeliveryDate": specialDates.ZdeliveryDate,
					"Zzonename": specialDates.Zzonename,
					"Zzonetype": specialDates.Zzonetype
				},
				success: function (oData) {},
				error: function (oResponse) {}
			});
		},
		getSchedulingDate: function () {
			var oOrModel = this.getModel("ZFIO_ORDER_SRV"),
				that = this,
				oDModel = this.getModel("data"),
				OD = this.getModel("OD").getProperty("/"),
				Items = this.getSelectedForSchedule();
			var ShipTo = [];
			if (this.getView().getModel("ROD") && this.getView().getModel("ROD").getProperty("/").ShipTo) {
				ShipTo = this.getView().getModel("ROD").getProperty("/ShipTo");
			} else if (this.getView().getModel("CO") && this.getView().getModel("CO").getProperty("/").ShipTo) {
				ShipTo = this.getView().getModel("CO").getProperty("/ShipTo");
			} else if (OD.ShipTo) {
				ShipTo = OD.ShipTo;
			}
			that.getView().setBusy(true);
			var aItems = [],
				oObject = {};
			for (var i in Items) {
				oObject = Items[i].getBindingContext("OD").getObject();
				aItems.push({
					"Material": oObject.Material,
					"ShipPoint": oObject.ShipPoint,
					"ReqQty": oObject.ReqQty.toString(),
					"Site": oObject.Site,
					"DelivDt": oObject.DelivDt,
					"DlvStatus": oObject.DlvStatus,
					"Newarticle": oObject.Newarticle,
					"AvailDt": oObject.AvailDt,
					"SchDt": oObject.SchDt,
					"HgLvItem": oObject.HgLvItem,
					"ItmNumber": oObject.ItmNumber.toString(),
					"ReaForRej": oObject.ReaForRej,
					"ItemBlock": oObject.ItemBlock,
					"ShipStatus": oObject.ShipStatus,
					"ItmCat": oObject.ItmCat,
					"SpordStatus": oObject.SpordStatus,
					"Selected": Items[i].getSelected() ? "X" : ""
				});
			}
			var currentdate = new Date();
			//	var sSurrentdate = currentdate.getDay() + "/" + currentdate.getMonth() + "/" + currentdate.getFullYear();
			var oPayload = {
				"ZdeliveryDate": currentdate,
				"ZshiptoNumber": OD.Customer,
				"OrderType": OD.OrderType,
				"UserName": this.getView().getModel("Header").getProperty("/Bname"),
				"ZipCode": ShipTo.PostlCode,
				"Item_attrSet": aItems,
				"AvailableDatesSet": [],
				"NewAtp": [],
				"RefdocCat": OD.RefdocCat, //Added by apaleru on 06/02/2020 for Return Calender #29433
				"RefDoc": OD.RefDoc //Added by apaleru on 06/02/2020 for Return Calender #29433
			};
			//SR 157768 - Routing Add-on process - chornigold - 11/10/2022
			if (this.getModel("QLCCodeModel")) {
				oPayload.QolcCode = this.getModel("QLCCodeModel").getProperty("/SelectedKey");
			}
			oOrModel.create("/zone_attrSet", oPayload, {
				success: function (oData, sresponse) {
					that.specialDates = sresponse.data.AvailableDatesSet.results;
					// 	var specialDates = [],
					// 		calType;
					var oCalTypeDropDown = that.getView().byId("delCatSel"),
						specialDates = [],
						calType,
						bRD = false,
						bBW = false,
						bRet = false,
						bCPU = false,
						//SR 140420 - Bobtastic Morning Service - chornigold - 8/5/2022
						bEMS = false,
						//SR 3522 - Next Day Bedding - chornigold - 10/26/2022
						bNDB = false,
						//SR 157768 - Routing Add-on process - chornigold - 11/8/2022
						bRAP = false;
					for (var i = 0; i < that.specialDates.length; i++) {
						if (that.specialDates[i].Zdelcat === "RD") {
							specialDates.push(that.specialDates[i]);
							bRD = true;
						}
						if (that.specialDates[i].Zdelcat === "BWB") {
							specialDates.push(that.specialDates[i]);
							bBW = true;
						}
						//SR 195359 - Tech service scheduling issue - chornigold - 8/7/2023
						if (that.specialDates[i].Zdelcat === "EMS") {
							specialDates.push(that.specialDates[i]);
							bEMS = true;
						}
						//SR 3522 - Next Day Bedding - chornigold - 10/26/2022
						if (that.specialDates[i].Zdelcat === "NDB") {
							specialDates.push(that.specialDates[i]);
							bNDB = true;
						}
						//SR 157768
						if (that.specialDates[i].RouteAddon === "X") {
							// specialDates.push(that.specialDates[i]);
							bRAP = true;
						}
					}
					/*Begin of changes by apaleru for Return Calender ZRE on 06/02/2020 for ticket #29433*/
					for (var i = 0; i < that.specialDates.length; i++) {
						if (that.specialDates[i].Zdelcat === "RET") {
							specialDates.push(that.specialDates[i]);
							bRet = true;
						}
					}
					/*End of changes by apaleru for Return Calender ZRE on 06/02/2020 for ticket #29433*/
					//SR 3522 - Next Day Bedding - chornigold - 11/11/2022
					if (bNDB && !bRD && !bBW) {
						var model = {
							"calTypes": [{
								"description": "Next Day Bedding",
								"key": "NDB"
							}]
						};
						that.getView().setModel(new JSONModel(model), "calTypeModel");
						that.getModel("calTypeModel").refresh();
					} else if (bNDB) {
						that.getModel("calTypeModel").getProperty("/calTypes").push({
							description: "Next Day Bedding",
							key: "NDB"
						});
						that.getModel("calTypeModel").refresh();
					}
					//SR 157768 - Routing Add-on Process - chornigold - 11/11/2022
					if (bRAP) {
						var bHasRAP = that.getModel("calTypeModel").getProperty("/calTypes").filter(function (item) {
							return item.key === "RAP";
						});
						if (!bHasRAP.length) {
							that.getModel("calTypeModel").getProperty("/calTypes").push({
								description: "Routing Add-on",
								key: "RAP"
							});
							that.getModel("calTypeModel").refresh();
						}
					}
					if (sresponse.data.NewAtp) {
						sresponse.data.NewAtp.visible = true;
					} else {
						sresponse.data.NewAtp = {};
						sresponse.data.NewAtp.visible = false;
					}
					/*Begin of changes by apaleru for Return Calender ZRE on 06/02/2020 for ticket #29433*/
					/*	(OD.OrderType === "ZOR" || OD.OrderType === "ZSD" || OD.OrderType ===
							"ZOR1" || OD.OrderType === "ZEMP" || OD.OrderType === "ZRAC")*/
					if (OD.OrderType === "ZRE" || (OD.RefdocCat === "H")) {
						calType = "RET";
					} else {
						calType = "RD";
					}
					/*End of changes by apaleru for Return Calender ZRE on 06/02/2020 for ticket #29433*/
					//SR 27034 - enable customer pick up scheduling - chornigold - 12/28/2021
					//The Items array created earlier in this method contains unselected items too so we can't rely on it. 
					var aSelectedItems = that.getView().byId("idOrdersTable").getSelectedItems();
					for (var i = 0; i < aSelectedItems.length; i++) {
						var selectedItem = that.getModel("OD").getProperty(aSelectedItems[i].getBindingContext("OD").getPath());
						//SR ????? - add DlvStatus === "OPEN" as valid logic - chornigold - 2/16/2022
						if (selectedItem.ShipPoint === "ZZ04" && selectedItem.ShipStatus === "" && (selectedItem.DlvStatus === "" || selectedItem.DlvStatus ===
								"OPEN") && selectedItem.SalessetHdr !== "X" && selectedItem.ItemStatus === "") {
							calType = "CPU";
							for (var i = 0; i < that.specialDates.length; i++) {
								if (that.specialDates[i].Zdelcat === "CPU") {
									specialDates.push(that.specialDates[i]);
									bCPU = true;
								}
							}
							break;
						}
					}
					//End SR 27034
					//SR 157768 - Routing Add On Process - chornigold - 11/7/2022
					if (OD.HdrEditFlags.QlcEnable === 'Y' && !that.getModel("QLCCodeModel")) {
						that.getQLCCodes()
					};
					var oModel = new JSONModel({
						specialDates: specialDates,
						NewAtp: sresponse.data.NewAtp,
						ShowCalendar: true,
						showAvailability: false,
						showMessage: false,
						//	minDate: maxDate,
						disabledDates: [],
						//Zdelcat: "RD"
						Zdelcat: calType,
						showQLC: OD.HdrEditFlags.QlcEnable === 'Y', //SR 157768
						CPUConfirmed: false //172658 - chornigold - 5/26/2023
					});
					that._oSchedule.setModel(oModel, "Schedule");
					if (that._oSchedule.getModel("Schedule").getData().NewAtp.results.length > 0) {
						oModel.setProperty("/showAvailability", true);

						if (that._oSchedule.getModel("Schedule").getData().NewAtp.results[0].ShipPoint !== "") {
							oModel.setProperty("/showMessage", true);
						} else {
							oModel.setProperty("/showMessage", false);
						}
					}
					if (bRD) {
						oModel.setProperty("/Zdelcat", "RD");
						oModel.setProperty("/ShowCalendar", true);
						oModel.setProperty("/showAvailability", false);
					} else if (bBW) {
						oModel.setProperty("/ShowCalendar", true);
						oModel.setProperty("/Zdelcat", "BWB");
						oModel.setProperty("/showAvailability", false);
					} else if (bRet) {
						oModel.setProperty("/ShowCalendar", true);
						oModel.setProperty("/Zdelcat", "RET");
						oModel.setProperty("/showAvailability", false);
					} else if (bCPU) {
						oModel.setProperty("/ShowCalendar", true);
						oModel.setProperty("/Zdelcat", "CPU");
						oModel.setProperty("/showAvailability", false);
						//SR 140420 - Bobtastic Morning Service - chornigold - 8/5/2022
					} else if (bEMS) {
						oModel.setProperty("/ShowCalendar", true);
						// oModel.setProperty("/Zdelcat", "EMS"); //SR 195359 - Tech service scheduling issue - chornigold - 8/7/2023
						//SR 3522 - Next Day Bedding - chornigold - 10/26/2022
					} else if (bNDB) {
						oModel.setProperty("/ShowCalendar", true);
						oModel.setProperty("/Zdelcat", "RD");
						oModel.setProperty("/showAvailability", false);
					} else {
						oModel.setProperty("/Zdelcat", "");
						oModel.setProperty("/ShowCalendar", false);
					}

					//Resetting the dates according to Cal Type
					//Setting up the array in correct sequence of code
					//Anudeep - 05/24/2022 - Prod Issue
					var aSDate = [];
					for (var i = 0; i < specialDates.length; i++) {
						if (specialDates[i].Zdelcat === calType) {
							aSDate.push(specialDates[i]);
						}
					}
					oModel.setProperty("/specialDates", aSDate);

					//SR 157768 - Routing Add-on - chornigold - 11/11/2022
					if (that.getModel("QLCCodeModel") && that.getModel("QLCCodeModel").getProperty("/SelectedKey") !== "") {
						//set calType RAP when we are selecting a qlc code and set the specialDates to those dates
						oModel.setProperty("/Zdelcat", "RAP");
						oModel.setProperty("/specialDates", that.specialDates.filter(function (item) {
							return item.RouteAddon === 'X';
						}));
					}
					that._oSchedule.open();
					that.getView().setBusy(false);
				},
				error: function (eResponse) {
					that.getView().setBusy(false);
					sap.m.MessageToast.show("ERROR: " + JSON.parse(eResponse.responseText).error.message.value);
				}
			});
		},
		setScheduleDateFilter: function (oEvent) {
			var specialDates = [];
			//SR 157768 - Routing Add on process - chornigold - 11/9/2022 
			if (oEvent.getSource().getSelectedKey() === "RAP") {
				for (var i = 0; i < this.specialDates.length; i++) {
					if (this.specialDates[i].RouteAddon === "X") {
						specialDates.push(this.specialDates[i]);
					}
				}
			} else {
				for (var i = 0; i < this.specialDates.length; i++) {
					if (this.specialDates[i].Zdelcat === oEvent.getSource().getSelectedKey()) {
						specialDates.push(this.specialDates[i]);
					}
				}
			}
			this._oSchedule.getModel("Schedule").setProperty("/specialDates", specialDates);
		},

		/*Add Article (Used in Change Order, Create Order & ROP Create)*/
		AddArticle: function (oEvent) {
			if (!this._oAddArticle) {
				this._oAddArticle = sap.ui.xmlfragment("AddArticle", "com.bobs.BobBazaar.fragments.AddArticle", this);
				this.getView().addDependent(this._oAddArticle);
			}
			var oModel = new JSONModel([{
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}, {
				Article: "",
				QTY: "",
				Valid: "N"
			}]);
			this._oAddArticle.setModel(oModel, "NewArticle");
			this._oAddArticle.open();
		},
		closeAddArticle: function () {
			this._oAddArticle.close();
		},
		submitAddArticle: function () {
			var valid = true,
				pending = "";
			var newArticles = this._oAddArticle.getModel("NewArticle").getProperty("/");
			for (var i = 0; i < newArticles.length; i++) {
				if (newArticles[i].Valid === "E") {
					valid = false;
				} else if (newArticles[i].Valid === "N" && newArticles[i].Article.trim() !== "") {
					pending = i;
				}
			}
			if (pending !== "") {
				this.validateArticle(pending, valid);
			} else if (valid) {
				this.addValidatedArticle();
			} else {
				sap.m.MessageToast.show("Please correct Invalid Article");
			}
		},
		validateArticle: function (i, callSubmit) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			var QTY = "";
			var sPath = "/" + i;
			var selectedItem = this._oAddArticle.getModel("NewArticle").getProperty(sPath);

			if (selectedItem.Article.trim() !== "") {
				//SR 140158 - chornigold - disable certain articles from being added to all order types - 8/23/2022
				// oZFIO_ORDER_SRVModel.read("/ArticleValidationSet(Matnr='" + selectedItem.Article + "',PostlCode='" + this.SoldToPostalCode +
				// 	"')", {
				var sROPNum = "",
					sOrderType = "";
				if (this.getModel("ROP")) {
					sROPNum = this.getModel("ROP").getProperty("/Ropnum") || "";
				}
				if (this.getModel("OD")) {
					sOrderType = this.getModel("OD").getProperty("/OrderType") || "";
				}
				oZFIO_ORDER_SRVModel.read("/ArticleValidationSet(Matnr='" + selectedItem.Article + "',PostlCode='" + this.SoldToPostalCode +
					"',OrderType='" + sOrderType +
					"',Ropnum='" + sROPNum +
					"')", {
						success: function (oData) {

							//Begin of change by apaleru on 11/01/2023 - #196479 START
							if (oData.SaleSet === 'X') {
								oData.Message = "INVALID ARTICLE";
								MessageToast.show("This Package '" + oData.Matnr +
									"' has been dropped and cannot be added to the cart. Don’t worry! Some/all individual articles still may be available. Please choose a different package/article."
								);
								that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/Valid", "E");
								return;
							}
							// End of change by apaleru on 11/01/2023 - #196479 END

							if (oData.Valid === "X") {
								QTY = "1";
								that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/Valid", "S");
								if (callSubmit) {
									that.addValidatedArticle();
								}
							} else {
								that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/Valid", "E");
							}
							//SR 140158 - messages aren't showing in certain scenarios - chornigold - 8/31/2022
							// 			if (oData.Message !== "" && that._oRouterArgs.Search.OrderType !== 'ZGIF') {
							if (oData.Message !== "" && (!that._oRouterArgs || that._oRouterArgs.Search.OrderType !== 'ZGIF')) {
								sap.m.MessageToast.show(oData.Message, {
									my: "center middle",
									at: "center middle",
								});
							}
							if (that._oAddArticle.getModel("NewArticle").getProperty(sPath + "/QTY") === "" ||
								parseInt(that._oAddArticle.getModel("NewArticle").getProperty(sPath + "/QTY")) <= 1) {
								that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/QTY", QTY);
							}
						},
						error: function (eResponse) {
							that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/Valid", "E");
						}
					});
			} else {
				that._oAddArticle.getModel("NewArticle").setProperty(sPath + "/Valid", "N");
			}
		},
		onArtcleChange: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("NewArticle").getPath();
			this.validateArticle(sPath.split("/")[1]);
		},
		addValidatedArticle: function () {
			var newArticles = this._oAddArticle.getModel("NewArticle").getProperty("/");
			var NewItem = [];
			for (var i = 0; i < newArticles.length; i++) {
				if (newArticles[i].Article.trim() !== "") {
					if (newArticles[i].QTY.trim() === "" || isNaN(newArticles[i].QTY.trim()) || parseInt(newArticles[i].QTY.trim()) <= 0) {
						// sap.m.MessageToast.show("Please enter valid quantity for SKU "+ newArticles[i].Article.trim());
						this._oAddArticle.getModel("NewArticle").setProperty("/" + i + "/QTY", 1); //Updated by Mahesh Paturu (10/11/2019)
						newArticles[i].QTY = 1; //Updated by Mahesh Paturu (10/11/2019)
						// return;
					}
					var newItem = {
						"CondType": "",
						"PriceOverride": "0.000",
						"DocNumber": this.OrderNumber,
						"Mtpos": "",
						"RecyclFee": "0.000",
						"CondValue": "0.000",
						"HgLvItem": "000000",
						"Uepst": "",
						"CompDt": null,
						"CondPUnt": "00000",
						"SiteDesc": "",
						"CondDUnt": "",
						"ItmNumber": "",
						"CondVal1": "0.0000",
						"Material": newArticles[i].Article,
						"ReaForRej": "",
						"ShipPoint": "",
						"ShortText": "",
						"SalessetHdr": "",
						"ShipMthd": "",
						"ReqQty": newArticles[i].QTY + "",
						"ItmCat": "",
						"ItmCatTxt": "",
						"Site": "",
						"AvailDt": null,
						"DelivDt": null,
						"SchDt": null,
						"NetValue": "0",
						"ItemBlock": "",
						"GoofVtext": "N",
						"GoofProof": "02",
						"ShipStatus": "",
						"RejStatus": "",
						"BillBlock": "",
						"Newarticle": "X"
					};
					NewItem.push(newItem);
				}
			}
			this._oAddArticle.close();
			if (this.updateOrder) {
				this.updateOrder(true, NewItem);
			} else if (this.postOrder) {
				this.postOrder(true, NewItem);
			}
		},
		//SR 33604 - enter navigation for items - chornigold - 7/7/2020
		onAddArticleEnter: function (oEvent) {
			var parentVBox,
				currentItem;
			parentVBox = oEvent.getSource().getParent().getParent().getParent();
			currentItem = parentVBox.indexOfItem(oEvent.getSource().getParent().getParent());
			if (currentItem < 9) {
				//increment to the next item
				parentVBox.getItems()[currentItem + 1].getItems()[0].getItems()[0].focus();
			} else {
				//do nothing - could in the future add all the items to the order if all of the items have been validated as correct...
			}
		},
		onArticleQuantityEnter: function (oEvent) {
			var parentVBox,
				currentItem;
			parentVBox = oEvent.getSource().getParent().getParent();
			currentItem = parentVBox.indexOfItem(oEvent.getSource().getParent());
			if (currentItem < 9) {
				parentVBox.getItems()[currentItem + 1].getItems()[0].getItems()[0].focus();
			}
		},
		//SR 33604 - end

		/*Shipping Point Drop Downs (Used in Order Change, Order Create & ROP Create)*/
		ShippingPointDD: function (OD, i, callBack) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			oZFIO_ORDER_SRVModel.read("/ShippingPointSet", {
				filters: [
					new Filter("Auart", FilterOperator.EQ, OD.OrderType),
					new Filter("Matnr", FilterOperator.EQ, OD.Item.results[i].Material),
					new Filter("Werks", FilterOperator.EQ, OD.Item.results[i].Site),
					new Filter("Erd", FilterOperator.EQ, OD.Erd)

				],
				success: function (oData) {
					that.getView().setBusy(false);
					that.OrderData.Item.results[i].ShippingPointDD = oData.results;
					if (callBack) {
						callBack(oData.results);
					}
				},
				error: function (eResponse) {
					that.getView().setBusy(false);
					if (callBack) {
						sap.m.MessageToast.show("No Shipping Point found");
					}
				}
			});
		},
		ShippingHPointSetDD: function (OD, callBack) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			oZFIO_ORDER_SRVModel.read("/ShippingHPointSet", {
				filters: [
					new Filter("OrdType", FilterOperator.EQ, OD.OrderType)
				],
				success: function (oData) {
					var oDataModel = new JSONModel(oData.results);
					that.getView().setModel(oDataModel, "ShippingHPointSetDD");
					if (callBack) {
						callBack(oData.results);
					}
				},
				error: function (eResponse) {
					if (callBack) {
						sap.m.MessageToast.show("No Shipping Point found");
					}
				}
			});
		},
		setAllShippingPoint: function (oEvent) {
			var selectedKey = oEvent.getSource().getSelectedKey();
			var OD = this.getView().getModel("OD").getProperty("/");
			var getDCList = false;
			for (var i = 0; i < OD.Item.results.length; i++) {
				if (OD.Item.results[i].EditShipPoint === "X" && OD.Item.results[i].ItemStatus === "") {
					if (OD.Item.results[i].ShipPoint !== selectedKey) {
						if (this.getView().getModel("OD").getProperty("/Item/results/" + i + "/ShipPoint") !== "ZZ05") {
							getDCList = true;
							this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipPoint", selectedKey);
							this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipMthd", oEvent.getSource().getSelectedItem().getText());
						}
					}
				}
			}
			if (getDCList) {
				this.setAllItemsDCListDD(OD, selectedKey);
				if (this.updateOrder) {
					this.updateOrder(true);
				} else if (this.postOrder) {
					this.postOrder(true);
				}
			}
		},
		setAllShippingPointWithKey: function (Key, Text) {
			var OD = this.getView().getModel("OD").getProperty("/"),
				getDCList = false,
				// SR 27034 - enable customer pickup scheduling - chornigold - 1/11/2022
				aPickUpItems = [];
			//This needs to be done before the shippoints are changed in the model so that we know what changes are about to occur and if all zz04's are removed
			var aItems = this.getView().getModel("OD").getProperty("/Item/results");
			for (var i = 0; i < aItems.length; i++) {
				if (aItems[i].EditShipPoint) {
					if (aItems[i].ShipPoint === "ZZ04" && Key !== aItems[i].ShipPoint) {
						aPickUpItems.push(aItems[i]);
					}
				}
			}
			// 			this.clearVolumeLocks(aPickUpItems);
			//End SR 27034
			for (var i = 0; i < OD.Item.results.length; i++) {
				//SR 182624 - CPU/Take - with Revenue recognition - chornigold - 5/25/2023
				//added takewithchk logic
				if (OD.Item.results[i].EditShipPoint === "X" && OD.Item.results[i].ItemStatus === "" && OD.Item.results[i].TakewithChk === '') {
					if (OD.Item.results[i].ShipPoint !== Key) {
						if (OD.Item.results[i].Ladgr === "X") {
							if (Key === "ZZ03" || Key === "ZZ04") {
								getDCList = true;
								this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipPoint", Key);
								this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipMthd", Text);
							}
							//SR 182624 - CPU/Take-With Revenue recognition - chornigold - 5/25/2023
							if (OD.Item.results[i].ShipPoint !== "ZZ03" && OD.Ropnum === "") {
								OD.Item.results[i].TakewithQty = "";
								OD.Item.results[i].TakewithChk = "";
							}
							//End SR 182624
						} else {

							// SR 27034 
							if (!((OD.Item.results[i].ShipPoint === "ZZ0A" || OD.Item.results[i].ShipPoint === "ZZ0B") && (Key === "ZZ0A" || Key ===
									"ZZ0B"))) {
								OD.Item.results[i].SchDt = null;
							}
							//End SR 27034

							if (this.getView().getModel("OD").getProperty("/Item/results/" + i + "/ShipPoint") !== "ZZ05") {
								getDCList = true;
								this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipPoint", Key);
								this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipMthd", Text);
							}
							//SR 182624 - CPU/Take-With Revenue recognition - chornigold - 5/25/2023
							if (OD.Item.results[i].ShipPoint !== "ZZ03" && OD.Ropnum === "") {
								OD.Item.results[i].TakewithQty = "";
								OD.Item.results[i].TakewithChk = "";
							}
							//End SR 182624
						}
					}
				}
			}
			if (getDCList) {
				this.setAllItemsDCListDD(OD, Key);
				if (this.updateOrder) {
					// 	this.updateOrder(true);
					this.updateOrder(true, undefined, aPickUpItems);
				} else if (this.postOrder) {
					// 	this.postOrder(true);
					this.postOrder(true, undefined, undefined, aPickUpItems);
				}
			}
			// 			SR 27034
			// 			this.clearVolumeLocks(aPickUpItems);
		},
		setAllItemsDCListDD: function (OD, ShipPoint) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			oZFIO_ORDER_SRVModel.read("/DCListSet", {
				filters: [
					new Filter("OrdType", FilterOperator.EQ, OD.OrderType),
					new Filter("ShipPt", FilterOperator.EQ, ShipPoint)
				],
				success: function (oData) {
					for (var i = 0; i < OD.Item.results.length; i++) {
						if (OD.Item.results[i].EditShipPoint === "X") {
							that.getView().getModel("OD").setProperty("/Item/results/" + i + "/DCListDD", oData.results);
						}
					}
				},
				error: function (eResponse) {}
			});
		},
		onChangeShippingPoint: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("OD").getPath();
			var i = sPath.charAt(sPath.length - 1);
			var SelectedKey = oEvent.getSource().getSelectedKey();
			if (SelectedKey.trim() !== "") {
				this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipMthd", oEvent.getSource().getSelectedItem().getText());
			}
			this.getDCListDD(this.getView().getModel("OD").getProperty("/"), i);
			if (this.updateOrder) {
				this.updateOrder(true);
			} else if (this.postOrder) {
				this.postOrder(true);
			}
		},
		setDCName: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("OD").getPath();
			var i = sPath.charAt(sPath.length - 1);
			this.getView().getModel("OD").setProperty("/Item/results/" + i + "/SiteDesc", oEvent.getSource().getSelectedItem().getText());
			this.callSimulate();
		},
		getItemCategory: function (OD, i, callBack) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			var aFilter = [];
			aFilter.push(new Filter("OrdType", FilterOperator.EQ, OD.OrderType));
			aFilter.push(new Filter("Material", FilterOperator.EQ, OD.Item.results[i].Material));
			if (OD.Item.results[i].SubItem || OD.Item.results[i].SalessetHdr === 'X') {
				aFilter.push(new Filter("HgLvItem", FilterOperator.EQ, OD.Item.results[i].Uepst));
			}
			oZFIO_ORDER_SRVModel.read("/ItmCatSet", {
				filters: aFilter,
				success: function (oData) {
					that.OrderData.Item.results[i].ItmCatDD = oData.results;
					that.getView().setBusy(false);
					if (callBack) {
						callBack(oData.results);
					}
				},
				error: function (eResponse) {
					that.getView().setBusy(false);
					if (callBack) {
						sap.m.MessageToast.show("No Item Category found");
					}
				}
			});
		},
		getSubitems: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("OD").getPath();
			var selectedItem = this.getView().getModel("OD").getProperty(sPath);
			var bVisible = false;
			if (selectedItem.ExpandIcon === "sap-icon://navigation-right-arrow") {
				bVisible = true;
				this.getView().getModel("OD").setProperty(sPath + "/ExpandIcon", "sap-icon://navigation-down-arrow");
			} else {
				this.getView().getModel("OD").setProperty(sPath + "/ExpandIcon", "sap-icon://navigation-right-arrow");
			}
			var Item = this.getView().getModel("OD").getProperty("/Item/results");
			for (var i = 0; i < Item.length; i++) {
				if (parseInt(Item[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
					this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ItemVisible", bVisible);
				}
			}
		},
		onOrderItemSelect: function (oEvent) {
			if (!oEvent.getParameters().selectAll) {
				var sPath = oEvent.getParameter("listItems")[0].getBindingContext("OD").getPath();
				if (this.getView().getModel("OD").getProperty(sPath).SalessetHdr === "X") {
					this.selectAllSubItems(this.getView().getModel("OD").getProperty(sPath).ItmNumber, oEvent.getParameter("selected"));
				}
			}
		},
		selectAllSubItems: function (ItmNumber, selected) {
			var Item = this.getView().getModel("OD").getProperty("/Item/results");
			for (var i = 0; i < Item.length; i++) {
				if (parseInt(Item[i].HgLvItem) === parseInt(ItmNumber)) {
					var sPath = "/Item/results/" + i;
					this.getView().getModel("OD").setProperty(sPath + "/Selected", selected);
				}
			}
		},

		/*Sales Associate (Used in Order Create and Change)*/
		setSalesAssociateTab: function () {
			this.getView().byId("idAssociateType").setSelectedKey("Associate 2");
			this.getView().byId("idAssociateItmNumber").setSelectedKey("000000");
			this.getView().byId("idAssociateName").setValue("");
			this.getView().byId("idAssociateNumber").setValue("");
			if (this.getView().getModel("Header")) {
				this.getView().byId("idStoreNo").setValue(this.getView().getModel("Header").getProperty("/Store"));
			}
			if (this.getView().getModel("AssociateSet")) {
				this.getView().getModel("AssociateSet").setProperty("/", []);
			}
		},
		AssociateTypesSetDD: function () {
			if (!(this.getView().getModel("AssociateTypesSetDD") && this.getView().getModel("AssociateTypesSetDD").getProperty("/").length >
					0)) {
				var oZFIO_ASSOCIATE_SRVModel = this.getModel("ZFIO_ASSOCIATE_SRV");
				var that = this;
				oZFIO_ASSOCIATE_SRVModel.read("/AssociateTypesSet", {
					success: function (oData) {
						var oViewModel = new JSONModel(oData.results);
						that.getView().setModel(oViewModel, "AssociateTypesSetDD");
					},
					error: function (eResponse) {}
				});
			}
		},
		setSalesAssociateItems: function () {
			var OD = this.getView().getModel("OD").getProperty("/");
			var Item = OD.Item.results;
			var SalesAssociateItems = [];
			this.Hpart = "";
			this.Ipart = "";
			if (OD.HdrEditFlags.Hapart === "X") {
				this.Hpart = "X";
				SalesAssociateItems.push({
					key: "000000",
					text: "000000"
				});
			}
			if (OD.HdrEditFlags.Iapart === "X") {
				this.Ipart = "X";
				for (var i = 0; i < Item.length; i++) {
					SalesAssociateItems.push({
						key: Item[i].ItmNumber,
						text: Item[i].ItmNumber
					});
				}
			}
			var SalesAssociateItemsModel = new JSONModel(SalesAssociateItems);
			this.getView().setModel(SalesAssociateItemsModel, "SalesAssociateItems");
			if (this.getView().byId("idStoreNo").getValue() === "") {
				this.getView().byId("idStoreNo").setValue(this.getView().getModel("Header").getProperty("/Store"));
			}
		},
		resetAssociateFilter: function () {
			this.getView().byId("idAssociateName").setValue("");
			this.getView().byId("idAssociateNumber").setValue("");
		},
		onAssociateSearch: function () {
			var aFilter = [];
			if (this.getView().byId("idAssociateName").getValue().trim() !== "") {
				aFilter.push(new Filter("Name1", FilterOperator.EQ, this.getView().byId("idAssociateName").getValue().trim()));
			} else if (this.getView().byId("idAssociateNumber").getValue().trim() !== "") {
				aFilter.push(new Filter("Accnt", FilterOperator.EQ, this.getView().byId("idAssociateNumber").getValue().trim()));
			}
			if (aFilter.length > 0) {
				aFilter.push(new Filter("Store", FilterOperator.EQ, this.getView().byId("idStoreNo").getValue()));
				var oZFIO_ASSOCIATE_SRV = this.getModel("ZFIO_ASSOCIATE_SRV");
				var that = this;
				oZFIO_ASSOCIATE_SRV.read("/AssociateSet", {
					filters: aFilter,
					success: function (oData) {
						var oViewModel = new JSONModel(oData.results);
						that.getView().setModel(oViewModel, "AssociateSet");
					},
					error: function (eResponse) {
						var oViewModel = new JSONModel([]);
						that.getView().setModel(oViewModel, "AssociateSet");
						sap.m.MessageToast.show("Not found!");
					}
				});
			} else {
				sap.m.MessageToast.show("Please enter search values");
			}
		},
		addSalesAssociate: function (oEvent) {
			var SelectedAssociate = this.getView().getModel("AssociateSet").getProperty(oEvent.getSource().getBindingContext(
						"AssociateSet")
					.getPath()),
				pRole = this.getView().byId("idAssociateType").getSelectedItem().getKey(),
				sItem = this.getView().byId("idAssociateItmNumber").getSelectedKey(),
				aSalesAssociate = this.getView().getModel("OD").getProperty("/SalesAssociate"),
				aFilter = [],
				bAdd = true,
				sMessage = "";
			//Only Header Part is X
			if (this.Hpart === "X" && this.Iapart === "") {
				aFilter = aSalesAssociate.filter(function (item) {
					return item.PartnRole === pRole;
				});
				if (aFilter.length) {
					bAdd = false;
					sMessage = "Duplicate Associate Found.";
				}
			} else if (this.Iapart === "X" && this.Hpart === "") {
				if (pRole !== "Z2") {
					bAdd = false;
					sMessage = "Only Guest Experience Specialist 2 is Allowed.";
				} else {
					aFilter = aSalesAssociate.filter(function (item) {
						return (item.PartnRole === pRole && item.ItmNumber === sItem);
					});
					if (aFilter.length) {
						bAdd = false;
						sMessage = "Duplicate Associate found for selected Item Number.";
					}
				}
			} else {
				if (sItem === "000000") {
					aFilter = aSalesAssociate.filter(function (item) {
						return item.PartnRole === pRole && item.ItmNumber === sItem;
					});
					if (aFilter.length) {
						bAdd = false;
						sMessage = "Duplicate Associate found for selected Item Number.";
					}
				} else {
					if (pRole !== "Z2") {
						bAdd = false;
						sMessage = "Only Guest Experience Specialist 2 is Allowed.";
					} else {
						aFilter = aSalesAssociate.filter(function (item) {
							return (item.PartnRole === pRole && item.ItmNumber === sItem);
						});
						if (aFilter.length) {
							bAdd = false;
							sMessage = "Duplicate Associate found for selected Item Number..";
						}
					}
				}
			}

			if (bAdd) {
				aSalesAssociate.push({
					"Adrnr": SelectedAssociate.Adrnr,
					"PartnRole": pRole,
					"Region": SelectedAssociate.Regio,
					"Taxjurcode": SelectedAssociate.StoreTaxjcd,
					"Country": SelectedAssociate.Country,
					"SdDoc": this.OrderNumber,
					"ItmNumber": sItem,
					"PartFunc": this.getView().byId("idAssociateType").getSelectedItem().getText(),
					"Name": SelectedAssociate.Name1,
					"Customer": SelectedAssociate.Accnt,
					"Street": SelectedAssociate.Street,
					"PostlCode": SelectedAssociate.PostCode1,
					"City": SelectedAssociate.City1,
					"Telephone": "",
					"Telephone2": "",
					"Email": SelectedAssociate.Email,
					"bDelete": true
				});
				this.getView().getModel("OD").setProperty("/SalesAssociate", aSalesAssociate);
			} else {
				sap.m.MessageToast.show(sMessage);
			}
		},
		deleteSalesAssociate: function (oEvent) {
			var sPath = oEvent.getSource().getBindingContext("OD").getPath();
			var iPosition = sPath.charAt(sPath.length - 1);
			var SalesAssociate = this.getView().getModel("OD").getProperty("/SalesAssociate");
			SalesAssociate.splice(iPosition, 1);
			this.getView().getModel("OD").setProperty("/SalesAssociate", SalesAssociate);
		},

		/*Value Helps*/
		//ItemCategory
		getItemCategoryValueHelp: function (oEvent) {
			var path = oEvent.getSource().getBindingContext("OD").getPath();
			this.ValueHelpItemCategoryPath = path;
			path = path.split("/");
			var i = path[path.length - 1];
			var that = this;
			var OD = that.OrderData; //this.getView().getModel("OD").getProperty("/");
			var oSource = oEvent.getSource();
			if (OD.Item.results[i].ItmCatDD && OD.Item.results[i].ItmCatDD.length > 0) {
				this.openItemCategoryValueHelp(oSource, OD.Item.results[i].ItmCatDD, OD.Item.results[i].ItmCat);
			} else {
				if (OD.Item.results[i].EditItmCat === "X") {
					this.getItemCategory(OD, i, function (ItmCatDD) {
						that.openItemCategoryValueHelp(oSource, ItmCatDD, OD.Item.results[i].ItmCat);
					});
				}
			}
		},
		openItemCategoryValueHelp: function (oSource, ItmCatDD, ItmCat) {
			var that = this;
			if (!that.ValueHelpItemCategoryPopup) {
				that.ValueHelpItemCategoryPopup = sap.ui.xmlfragment("SalesReceipt", "com.bobs.BobBazaar.fragments.ValueHelpItemCategory", that);
				that.getView().addDependent(that.ValueHelpItemCategoryPopup);
			}
			for (var i = 0; i < ItmCatDD.length; i++) {
				ItmCatDD.Selected = false;
				if (ItmCatDD[i].Key === ItmCat) {
					ItmCatDD[i].Selected = true;
					break;
				}
			}
			var ValueHelpItemCategoryModel = new JSONModel({
				DD: ItmCatDD
			});
			that.ValueHelpItemCategoryPopup.setModel(ValueHelpItemCategoryModel);
			that.ValueHelpItemCategoryPopup.openBy(oSource);
		},
		selectValueHelpItemCategoryPopup: function (oEvent) {
			var path = this.ValueHelpItemCategoryPath;
			var selectedPath = oEvent.getSource().getSelectedItem().getBindingContext().getPath();
			var oSelectedDD = this.ValueHelpItemCategoryPopup.getModel().getProperty(selectedPath);
			this.getView().getModel("OD").setProperty(path + "/ItmCat", oSelectedDD.Key);
			this.getView().getModel("OD").setProperty(path + "/ItmCatTxt", oSelectedDD.Value);
			this.ValueHelpItemCategoryPopup.close();
			if (this.updateOrder) {
				this.updateOrder(true);
			} else if (this.postOrder) {
				this.postOrder(true);
			}
		},
		closeValueHelpItemCategoryPopup: function () {
			this.ValueHelpItemCategoryPopup.close();
		},
		//ShippingPoint
		getShippingPointValueHelp: function (oEvent) {
			var path = oEvent.getSource().getBindingContext("OD").getPath();
			this.ValueHelpShippingPointPath = path;
			path = path.split("/");
			var i = path[path.length - 1];
			var that = this;
			var oSource = oEvent.getSource();
			var OD = that.OrderData; //this.getView().getModel("OD").getProperty("/");
			if (OD.Item.results[i].ShippingPointDD && OD.Item.results[i].ShippingPointDD.length > 0) {
				this.openShippingPointValueHelp(oSource, OD.Item.results[i].ShippingPointDD, OD.Item.results[i].ShipPoint);
			} else {
				if (OD.Item.results[i].EditShipPoint === "X") {
					this.ShippingPointDD(OD, i, function (ShippingPointDD) {
						that.openShippingPointValueHelp(oSource, ShippingPointDD, OD.Item.results[i].ShipPoint);
					});
				}
			}
		},
		openShippingPointValueHelp: function (oSource, ShippingPointDD, ShipPoint) {
			var that = this;
			if (!that.ValueHelpShippingPointPopup) {
				that.ValueHelpShippingPointPopup = sap.ui.xmlfragment("ShippingPoint", "com.bobs.BobBazaar.fragments.ValueHelpShippingPoint", that);
				that.getView().addDependent(that.ValueHelpShippingPointPopup);
			}
			for (var i = 0; i < ShippingPointDD.length; i++) {
				if (ShippingPointDD[i].Vstel === ShipPoint) {
					ShippingPointDD[i].Selected = true;
					break;
				}
			}
			var ValueHelpShippingPointModel = new JSONModel({
				DD: ShippingPointDD
			});
			that.ValueHelpShippingPointPopup.setModel(ValueHelpShippingPointModel);
			that.ValueHelpShippingPointPopup.openBy(oSource);
		},
		selectValueHelpShippingPointPopup: function (oEvent) {
			var path = this.ValueHelpShippingPointPath,
				selectedPath = oEvent.getSource().getSelectedItem().getBindingContext().getPath(),
				oSelectedDD = this.ValueHelpShippingPointPopup.getModel().getProperty(selectedPath),
				selectedItem = this.getView().getModel("OD").getProperty(path),
				// SR 27034 - enable customer pickup scheduling - chornigold - 1/11/2022
				aPickUpItems = [];
			//This needs to be done before the shippoints are changed in the model so that we know what changes are about to occur and if all zz04's are removed
			if (selectedItem.SalessetHdr === 'X') {
				var aItems = this.getView().getModel("OD").getProperty("/Item/results");
				for (var i = 0; i < aItems.length; i++) {
					if (parseInt(aItems[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
						if (aItems[i].EditShipPoint) {
							if (aItems[i].ShipPoint === "ZZ04" && oSelectedDD.Vstel !== aItems[i].ShipPoint) {
								aPickUpItems.push(aItems[i]);
							}
						}
					}
				}
			}
			if (selectedItem.ShipPoint === "ZZ04" && oSelectedDD.Vstel !== selectedItem.ShipPoint) {
				aPickUpItems.push(selectedItem);
			}
			// 			this.clearVolumeLocks(aPickUpItems);
			if (!((selectedItem.ShipPoint === "ZZ0A" || selectedItem.ShipPoint === "ZZ0B") && (oSelectedDD.Vstel === "ZZ0A" || oSelectedDD.Vstel ===
					"ZZ0B"))) {
				selectedItem.SchDt = null;
			}
			//End SR 27034
			//SR 182624 - CPU/Take-With Revenue recognition - chornigold - 5/25/2023
			if (selectedItem.ShipPoint !== "ZZ03" && this.getModel("OD").getProperty("/Ropnum") === "") {
				selectedItem.TakewithQty = "";
				selectedItem.TakewithChk = "";
			}
			//End SR 182624
			this.getView().getModel("OD").setProperty(path + "/ShipPoint", oSelectedDD.Vstel);
			this.getView().getModel("OD").setProperty(path + "/ShipMthd", oSelectedDD.Vtext);

			if (selectedItem.SalessetHdr === 'X') {
				var Item = this.getView().getModel("OD").getProperty("/Item/results");
				for (var i = 0; i < Item.length; i++) {
					if (parseInt(Item[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
						// SR 27034
						if (!((Item[i].ShipPoint === "ZZ0A" || Item[i].ShipPoint === "ZZ0B") && (oSelectedDD.Vstel === "ZZ0A" || oSelectedDD.Vstel ===
								"ZZ0B"))) {
							Item[i].SchDt = null;
						}
						//End SR 27034
						//SR 182624 - CPU/Take-With Revenue recognition - chornigold - 5/25/2023
						if (aItems[i].ShipPoint !== "ZZ03" && this.getModel("OD").getProperty("/Ropnum") === "") {
							aItems[i].TakewithQty = "";
							aItems[i].TakewithChk = "";
						}
						//End SR 182624
						this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipPoint", oSelectedDD.Vstel);
						this.getView().getModel("OD").setProperty("/Item/results/" + i + "/ShipMthd", oSelectedDD.Vtext);
					}
				}
			}

			this.ValueHelpShippingPointPopup.close();
			if (this.updateOrder) {
				// this.updateOrder(true);
				this.updateOrder(true, undefined, aPickUpItems);
			} else if (this.postOrder) {
				// this.postOrder(true);
				this.postOrder(true, undefined, undefined, aPickUpItems);
			}
			//SR 27034 
			// 			this.clearVolumeLocks(aPickUpItems);
		},
		closeValueHelpShippingPointPopup: function () {
			this.ValueHelpShippingPointPopup.close();
		},
		//Site
		getDCListValueHelp: function (oEvent) {
			var path = oEvent.getSource().getBindingContext("OD").getPath();
			this.ValueHelpDCListPath = path;
			path = path.split("/");
			var i = path[path.length - 1];
			var that = this;
			var oSource = oEvent.getSource();
			var OD = that.OrderData; //this.getView().getModel("OD").getProperty("/");
			if (OD.Item.results[i].EditSite === "X") {
				this.getDCListDD(OD, i, function (DCListDD) {
					that.openDCListValueHelp(oSource, DCListDD, OD.Item.results[i].Site);
				});
			}
		},
		openDCListValueHelp: function (oSource, DCListDD, Site) {
			var that = this;
			if (!that.ValueHelpDCListPopup) {
				that.ValueHelpDCListPopup = sap.ui.xmlfragment("DCList", "com.bobs.BobBazaar.fragments.ValueHelpDCList", that);
				that.getView().addDependent(that.ValueHelpDCListPopup);
			}
			for (var i = 0; i < DCListDD.length; i++) {
				if (DCListDD[i].DcValue === Site) {
					DCListDD[i].Selected = true;
					break;
				}
			}
			var ValueHelpDCListModel = new JSONModel({
				DD: DCListDD,
				Search: ""
			});
			ValueHelpDCListModel.setSizeLimit(DCListDD.length);
			that.ValueHelpDCListPopup.setModel(ValueHelpDCListModel);
			that.ValueHelpDCListPopup.openBy(oSource);
		},
		selectValueHelpDCListPopup: function (oEvent) {
			/*var path = this.ValueHelpDCListPath;
			var selectedPath = oEvent.getSource().getSelectedItem().getBindingContext().getPath();
			var oSelectedDD = this.ValueHelpDCListPopup.getModel().getProperty(selectedPath);
			this.getView().getModel("OD").setProperty(path + "/Site", oSelectedDD.DcValue);
			this.getView().getModel("OD").setProperty(path + "/SiteDesc", oSelectedDD.DcName);
			this.ValueHelpDCListPopup.close();
			if (this.updateOrder) {
				this.updateOrder(true);
			} else if (this.postOrder) {
				this.postOrder(true);
			}*/ //Commented by apaleru on /18/2020 to test DC Chnages which is existing in production today
			var path = this.ValueHelpDCListPath,
				selectedPath = oEvent.getSource().getSelectedItem().getBindingContext().getPath(),
				oSelectedDD = this.ValueHelpDCListPopup.getModel().getProperty(selectedPath),
				selectedItem = this.getView().getModel("OD").getProperty(path),
				// SR 27034 - enable customer pickup scheduling - chornigold - 1/11/2022
				aPickUpItems = [];
			//This needs to be done before the shippoints are changed in the model so that we know what changes are about to occur and if all zz04's are removed
			if (selectedItem.SalessetHdr === 'X') {
				var aItems = this.getView().getModel("OD").getProperty("/Item/results");
				for (var i = 0; i < aItems.length; i++) {
					if (parseInt(aItems[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
						if (aItems[i].EditShipPoint) {
							if (aItems[i].ShipPoint === "ZZ04" && oSelectedDD.DcValue !== aItems[i].Site) {
								aPickUpItems.push(aItems[i]);
							}
						}
					}
				}
			}
			if (selectedItem.ShipPoint === "ZZ04" && oSelectedDD.DcValue !== selectedItem.Site) {
				aPickUpItems.push(selectedItem);
			}
			// 			this.clearVolumeLocks(aPickUpItems);
			//End SR 27034
			this.getView().getModel("OD").setProperty(path + "/Site", oSelectedDD.DcValue);
			this.getView().getModel("OD").setProperty(path + "/SiteDesc", oSelectedDD.DcName);
			if (selectedItem.SalessetHdr === 'X') {
				var Item = this.getView().getModel("OD").getProperty("/Item/results");
				for (var i = 0; i < Item.length; i++) {
					if (parseInt(Item[i].HgLvItem) === parseInt(selectedItem.ItmNumber)) {
						this.getView().getModel("OD").setProperty("/Item/results/" + i + "/Site", oSelectedDD.DcValue);
						this.getView().getModel("OD").setProperty("/Item/results/" + i + "/SiteDesc", oSelectedDD.DcName);
					}
				}
			}
			this.ValueHelpDCListPopup.close();
			if (this.updateOrder) {
				// this.updateOrder(true);
				this.updateOrder(true, undefined, aPickUpItems);
			} else if (this.postOrder) {
				// this.postOrder(true);
				this.postOrder(true, undefined, undefined, aPickUpItems);
			}
		},
		closeValueHelpDCListPopup: function () {
			this.ValueHelpDCListPopup.close();
		},
		handleSearchDCList: function (oEvent) {
			var sValue = oEvent.getSource().getValue();
			// var oFilter = new Filter("DcName", sap.ui.model.FilterOperator.Contains, sValue);
			var oFilter = new Filter({
				filters: [
					new Filter("DcValue", sap.ui.model.FilterOperator.Contains, sValue),
					new Filter("DcName", sap.ui.model.FilterOperator.Contains, sValue)
				],
				and: false
			});
			var oBinding = oEvent.getSource().getParent().getItems()[1].getContent()[0].getBinding("items");
			oBinding.filter(oFilter);
		},
		//ShippingPointH
		getShippingPointHValueHelp: function (oEvent) {
			var that = this;
			var oSource = oEvent.getSource();
			var sValue = oSource.getValue();
			var OD = this.getView().getModel("OD").getProperty("/");
			if (that.getView().getModel("ShippingHPointSetDD") && that.getView().getModel("ShippingHPointSetDD").getProperty("/").length > 0) {
				this.openShippingPointHValueHelp(oSource, that.getView().getModel("ShippingHPointSetDD").getProperty("/"), sValue);
			} else {
				this.ShippingHPointSetDD(OD, function (ShippingPointDD) {
					that.openShippingPointHValueHelp(oSource, ShippingPointDD, sValue);
				});
			}
		},
		openShippingPointHValueHelp: function (oSource, ShippingPointHDD, ShipPoint) {
			var that = this;
			if (!that.ValueHelpShippingPointHPopup) {
				that.ValueHelpShippingPointHPopup = sap.ui.xmlfragment("ShippingPointH", "com.bobs.BobBazaar.fragments.ValueHelpShippingPointH", that);
				that.getView().addDependent(that.ValueHelpShippingPointHPopup);
			}
			for (var i = 0; i < ShippingPointHDD.length; i++) {
				if (ShippingPointHDD[i].Vstel === ShipPoint) {
					ShippingPointHDD[i].Selected = true;
					break;
				}
			}
			var ValueHelpShippingPointHModel = new JSONModel({
				DD: ShippingPointHDD
			});
			that.ValueHelpShippingPointHPopup.setModel(ValueHelpShippingPointHModel);
			that.ValueHelpShippingPointHPopup.openBy(oSource);
		},
		selectValueHelpShippingPointHPopup: function (oEvent) {
			this.ValueHelpShippingPointHPopup.close();
			var selectedPath = oEvent.getSource().getSelectedItem().getBindingContext().getPath();
			var oSelectedDD = this.ValueHelpShippingPointHPopup.getModel().getProperty(selectedPath);
			this.getView().byId("idAllShippingPoint").setValue(oSelectedDD.Vtext);
			this.setAllShippingPointWithKey(oSelectedDD.ShiptPt, oSelectedDD.Vtext);
		},
		closeValueHelpShippingPointHPopup: function () {
			this.ValueHelpShippingPointHPopup.close();
		},
		setBlockReasonDesc: function (oEvent) {
			var ReasonDesc = oEvent.getSource().getSelectedItem().getText();
			this._oBlock.getModel("Block").setProperty("/ReasonDesc", ReasonDesc);
		},
		setCancelReasonDesc: function (oEvent) {
			var ReasonDesc = oEvent.getSource().getSelectedItem().getText();
			this._oCancelItem.getModel("CancelItem").setProperty("/ReasonDesc", ReasonDesc);
		},
		openDelivery: function (oEvent) {
			var sDeliveryNumber;
			if (this.getModel("OrderDetailsView") && this.getModel("OrderDetailsView").getProperty("/mode") === "edit") {
				sap.m.MessageToast.show("Cannot navigate from Order edit");
			} else {
				//###SCHINDAM SAVE BOBBOOST Text
				if (oEvent) {
					sDeliveryNumber = oEvent.getSource().getText();
				} else {
					sDeliveryNumber = this.DeliveryNumber;
				}
				//###SCHINDAM SAVE BOBBOOST Text
				gBusyDialog.open();
				var ZFIO_ORDER_SRV = this.getModel("ZFIO_ORDER_SRV");
				var that = this;
				ZFIO_ORDER_SRV.callFunction("/ReadOrderByDelivery", {
					method: "GET",
					urlParameters: {
						"Delivery": sDeliveryNumber
					},
					success: function (oData, sResponse) {
						gBusyDialog.close();
						if (oData.Refdocno === "") {
							sap.m.MessageToast.show("No Delivery Found!", {
								my: "center middle",
								at: "center middle"
							});
						} else {
							gBusyDialog.close();
							var sEwmDelivery = oData.ReadOrderByDelivery.EwmDelivery;
							var sEWMurl = that.getView().getModel("Header").getData().EWMSysURL;
							var sECCurl = that.getView().getModel("Header").getData().ECCSysURL;
							var path = window.location.href.split("#")[0] + "#ZSEMDEL-display?Delivery=" + sDeliveryNumber + "&EwmDelivery=" +
								sEwmDelivery;
							window.open(path);

						}
					},
					error: function (eResponse) {
						sap.m.MessageToast.show("No Delivery Found!", {
							my: "center middle",
							at: "center middle"
						});
						gBusyDialog.close();
					}
				});

				// ******
				// var path = window.location.href.split("#")[0] + "#ZSEMDEL-display?Delivery=" + oEvent.getSource().getText();
				// window.open(path);
			}
		},
		openOrderLink: function (oEvent) {
			if (this.getModel("OrderDetailsView") && this.getModel("OrderDetailsView").getProperty("/mode") === "edit") {
				sap.m.MessageToast.show("Cannot navigate from Order edit");
			} else {
				this.getRouter().navTo("OrderDetails", {
					objectId: oEvent.getSource().getText()
				});
			}
		},

		_validateGiftCardNumber: function (CCNUMBER) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			oZFIO_ORDER_SRVModel.callFunction("/CheckCard", {
				method: "GET",
				urlParameters: {
					"Cctype": "GIF",
					"Ccnumber": CCNUMBER
				},
				success: function (oData) {
					if (oData.CheckCard.Valid === "X") {
						var bal = parseFloat(oData.CheckCard.Balance).toFixed(2);
						var giftCard = oData.CheckCard.Ccnumber;
						that.getView().byId("idGiftValue").setText(bal);
						that.getView().byId("giftValue").setText("Gift Card Balance: #" + giftCard +
							" has a balance of $" + bal + "");

					} else {
						sap.m.MessageToast.show("Invalid Card Number – Please reenter");
					}

				},
				error: function (oResponse) {
					that.getView().byId("giftValue").setVisible(false);

				}
			});
		},

		_validateAccountNumber: function (CCTYPE, CCNUMBER, sFieldName, CallBack) {
			var oZFIO_ORDER_SRVModel = this.getModel("ZFIO_ORDER_SRV");
			var that = this;
			oZFIO_ORDER_SRVModel.callFunction("/CheckCard", {
				method: "GET",
				urlParameters: {
					"Cctype": CCTYPE,
					"Ccnumber": CCNUMBER
				},
				success: function (oData) {
					if (oData.CheckCard.Valid === "X") {
						CallBack(that);
					} else {
						that.getView().byId(sFieldName).setValueState("Error");
					}
				},
				error: function (oResponse) {
					that._showMessageBox("Error", "standard", "", JSON.parse(oResponse.responseText).error.message.value, "");
				}
			});
		},

		/*PAYMENTS*/
		/*Enable Ingenico Device Paymentment*/
		IngenicoDevice: function () {
			this.idBoltButtonVisible = this.getView().byId("idBoltButton").getVisible();
			this.idBoltDataVisible = this.getView().byId("idBoltData").getVisible();
			this.idBoltInputVisible = this.getView().byId("idBoltInput").getVisible();
			this.getView().byId("idBoltButton").setVisible(false);
			this.getView().byId("idBoltData").setVisible(false);
			this.getView().byId("idBoltInput").setVisible(false);
			this.getView().byId("idIngenicoDeviceButton").setVisible(false);
			this.getView().byId("idIngenicoDevice").setVisible(true);
			this.getView().byId("idCCManualEntry").setVisible(false);
			this.getView().byId("idCCBacktoReturn").setVisible(false);
			this.getView().byId("idBackupDevice").setVisible(false);
			this.getView().byId("idBackupDeviceButton").setVisible(false);
			this.resetIngenicoDevice();
		},

		/*Enable Backup Device Paymentment*/
		BackupDevicePress: function () {
			var that = this;
			//sap.m.MessageToast.show("Warning: Use only when processing Life Without SAP credit card payment that has already received an auth via the backup credit card machine");
			var sText =
				"Use only when processing Life Without SAP credit card payment that has already received an auth via the backup credit card machine";
			sap.m.MessageBox.confirm(sText, {
				title: "Warning",
				initialFocus: sap.m.MessageBox.Action.OK,
				onClose: function (sButton) {
					if (sButton === MessageBox.Action.OK) {
						that.idBoltButtonVisible = that.getView().byId("idBoltButton").getVisible();
						that.idBoltDataVisible = that.getView().byId("idBoltData").getVisible();
						that.idBoltInputVisible = that.getView().byId("idBoltInput").getVisible();
						that.getView().byId("idBoltButton").setVisible(false);
						that.getView().byId("idBoltData").setVisible(false);
						that.getView().byId("idBoltInput").setVisible(false);
						that.getView().byId("idIngenicoDeviceButton").setVisible(false);
						that.getView().byId("idIngenicoDevice").setVisible(false);
						that.getView().byId("idBackupDevice").setVisible(true);
						that.getView().byId("idCCManualEntry").setVisible(false);
						that.getView().byId("idCCBacktoReturn").setVisible(false);
						that.getView().byId("idBackupDeviceButton").setVisible(false);
						that.resetBackupDevice();

					} else if (sButton === MessageBox.Action.CANCEL) {
						return;
					}
				}
			});
			this._enableDisableGiftCards();
		},

		/*Validate and Make Ingenico Device Paymentment*/
		addPaymentIngenicoDevice: function () {
			// Begin of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
			var selectedItemText = this.getView().byId("idSelectCardonFile").getSelectedItem();
			if (selectedItemText) {
				var Cardlimit = Number(selectedItemText.getAdditionalText().split("$")[1]);
			} else {
				if (this.getView().byId("idSelectCardonFile").getVisible() === true) {
					sap.m.MessageToast.show("Please Choose Valid Card Number");
					return;
				}
			}
			var enteredAmount = Number(this.getView().byId("idIngenicoDeviceAmount").getValue());
			if (!enteredAmount) {
				sap.m.MessageToast.show("Invaid Amount");
				return;
			}
			//SR 89023 change the logic here to not catch non return payments -ends at if statement
			var ROPNum = this.getModel("OD").getProperty("/Ropnum"),
				previousPaymentValidROPS = ["03", "04", "05", "27", "28"];
			if (Cardlimit < enteredAmount && previousPaymentValidROPS.indexOf(ROPNum) === -1) {
				sap.m.MessageToast.show("Value exceeds amount available for refund");
				this.getView().byId("idCCTypeText").setText("");
				this.getView().byId("idIngenicoDeviceAmount").setValue("");
				this.getView().byId("idSelectCardonFile").setSelectedKey("");
				return;
			}
			// End of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
			if (this.validateExpDate()) {
				var ExpDate = new Date(this.getView().byId("idExpDate").getValue().split("/").join("/27/"));
				ExpDate.setHours(11);
				this.getView().byId("idExpDate").setValueState("None");
				// Begin of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
				var manulainput = this.getView().byId("idCardNumber").getVisible();
				var IngenicoDeviceCardNumber = "";
				if (manulainput) {
					IngenicoDeviceCardNumber = this.getView().byId("idCardNumber").getValue();
				} else {
					if (sap.ui.getCore().CardRefund === "X" && sap.ui.getCore().CardReturn === "ROP") {
						var paymentData = this.getView().getModel("ROD").getProperty("/OldPaymentSet/results");
						for (var i = 0; i < paymentData.length; i++) {
							if (this.getView().byId("idSelectCardonFile").getSelectedItem().getText().substring(0, 2) === paymentData[i].CcNumber.substring(
									0, 2) && this.getView().byId("idSelectCardonFile").getSelectedItem().getText().substr(-4) === paymentData[i].CcNumber.substr(-
									4)) {
								IngenicoDeviceCardNumber = paymentData[i].CcNumber;
							}
						}
					} else if (sap.ui.getCore().CardReturn === "X") {
						var Refpay = this.getView().getModel("Refpay").getProperty("/");
						for (var i = 0; i < Refpay.length; i++) {
							if (this.getView().byId("idSelectCardonFile").getSelectedItem().getText().substring(0, 2) === Refpay[i].CcNumber.substring(
									0, 2) && this.getView().byId("idSelectCardonFile").getSelectedItem().getText().substr(-4) === Refpay[i].CcNumber.substr(-
									4)) {
								IngenicoDeviceCardNumber = Refpay[i].CcNumber;
							}
						}
						// IngenicoDeviceCardNumber = this.getView().byId("idSelectCardonFile").getSelectedItem().getText();
					}
					//SR 89023 - enable previous payments - chornigold - 6/8/2021
					else if (this.getModel("paymentsDropdown").getData().length > 0) {
						var selectedCard = this.getModel("paymentsDropdown").getData()[this.getView().byId("idSelectCardonFile").getSelectedIndex()];
						IngenicoDeviceCardNumber = selectedCard.Reasontext;
						// 		if (this.getView().byId("idIngenicoDeviceAmount").getValue() > selectedCard.Authamount) {
						if (parseFloat(this.getView().byId("idIngenicoDeviceAmount").getValue()) > parseFloat(selectedCard.CcLimit)) {
							sap.m.MessageToast.show("Error. Payment on previous card amount exceeds $" + this.getModel("ROD").getProperty("/CreditLimit") +
								" limit. New payment must be taken");
							// 			sap.m.MessageToast.show("Error. Payment on previous card amount exceeds $" + "750.00" +
							// 				" limit. New payment must be taken");
							return;
						} else {
							// 			selectedCard.Authamount -= parseFloat(this.getView().byId("idIngenicoDeviceAmount").getValue());
							selectedCard.CcLimit -= parseFloat(this.getView().byId("idIngenicoDeviceAmount").getValue());

						}
					}
				}

				// End of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
				// var IngenicoDeviceCardNumber = this.getView().byId("idCardNumber").getValue();
				this.getView().byId("idSelectCardonFile").setSelectedKey("");
				if (IngenicoDeviceCardNumber.trim() !== "") {
					var NewCard = this.getView().getModel("NewCard").getProperty("/");
					var CardType = NewCard.Cctype;
					this.getView().byId("idCardNumber").setValueState("None");
					var Payments = this.getModel("Payments").getProperty("/");
					if (parseFloat(Payments.BalanceDue) > 0) {
						var AppliedList = Payments.AppliedList;

						// Begin of schindam on 03/03/2021 - Return card payment validation
						if (sap.ui.getCore().CardReturn === "ROP" || sap.ui.getCore().CardReturn === "X") {
							var TotalAmount = 0;
							for (var i = 0; i < Payments.AppliedList.length; i++) {
								if (Payments.AppliedList[i].FCardNumber === IngenicoDeviceCardNumber)
									TotalAmount = parseFloat(TotalAmount) + parseFloat(Payments.AppliedList[i].Amount);
							}
							TotalAmount = TotalAmount + enteredAmount;
							if (Cardlimit < TotalAmount) {
								sap.m.MessageToast.show("Value exceeds amount available for refund");
								this.getView().byId("idCCTypeText").setText("");
								this.getView().byId("idIngenicoDeviceAmount").setValue("");
								this.getView().byId("idSelectCardonFile").setSelectedKey("");
								return;
							}
						}
						// End of of schindam on 03/03/2021- Return card payment validation
						//SR 89023 - enable previous payments - chornigold

						//End SR 89023
						var IngenicoDeviceAmount = this.getView().byId("idIngenicoDeviceAmount").getValue();
						if (IngenicoDeviceAmount.trim() !== "" && parseFloat(IngenicoDeviceAmount) > 0 && parseFloat(IngenicoDeviceAmount) <=
							parseFloat(
								Payments.BalanceDue)) {
							//SR 89023 - add prevpayment text in reasontext if this is a previous payment - for keeping track of deleting payments and restoring to the card's limit
							//SR 172335 - incorrectly labeling new payments as previous payments - chornigold - 3/21/2023
							if (this.getView().byId("idSelectCardonFile").getVisible()) {
								// if (this.getModel("paymentsDropdown").getProperty("/").length > 0 && previousPaymentValidROPS.indexOf(ROPNum) !== -1) {
								AppliedList.unshift({
									Type: "CC",
									MoP: CardType,
									CardNumber: IngenicoDeviceCardNumber.substring(IngenicoDeviceCardNumber.length - 4, IngenicoDeviceCardNumber.length),
									FCardNumber: IngenicoDeviceCardNumber,
									Date: ExpDate,
									Amount: parseFloat(IngenicoDeviceAmount),
									Name: CardType,
									SdDoc: this.OrderNumber,
									Deletable: true,
									Ccins: CardType,
									Reasontext: "PrevPayment",
									Dataorigin: "B",
									Merchidcl: Payments.CCStore //SR 201207 - Add field for bolt merchant ID - chornigold - 10/17/2023 ?? should this be triggered for previous payments
								});
							} else {
								AppliedList.unshift({
									Type: "CC",
									MoP: CardType,
									CardNumber: IngenicoDeviceCardNumber.substring(IngenicoDeviceCardNumber.length - 4, IngenicoDeviceCardNumber.length),
									FCardNumber: IngenicoDeviceCardNumber,
									Date: ExpDate,
									Amount: parseFloat(IngenicoDeviceAmount),
									Name: CardType,
									SdDoc: this.OrderNumber,
									Deletable: true,
									Ccins: CardType,
									Dataorigin: "M", //SR 98031 - Add credit card source identifiers - chornigold - 7/23/2021
									Merchidcl: Payments.CCStore //SR 201207 - Add field for bolt merchant ID - chornigold - 10/17/2023
								});
							}
							this.getModel("Payments").setProperty("/AppliedList", AppliedList);
							this.evaluatePayment();
							this.resetIngenicoDevice();
						} else {
							sap.m.MessageToast.show("Invalid Amount");
							this.getView().byId("idCCTypeText").setText("");
							this.getView().byId("idIngenicoDeviceAmount").setValue("");
							this.getView().byId("idSelectCardonFile").setSelectedKey("");
						}
					} else {
						sap.m.MessageToast.show("Zero Balance Due");
						this.getView().byId("idCCTypeText").setText("");
						this.getView().byId("idIngenicoDeviceAmount").setValue("");
						this.getView().byId("idSelectCardonFile").setSelectedKey("");
					}
				} else {
					sap.m.MessageToast.show("Please enter valid Card Number");
					this.getView().byId("idCardNumber").setValueState("Error");
				}
			} else {
				//SR 169431- remove default expiration date - chornigold - 2/8/2023
				if (parseInt(this.getView().byId("idExpDate").getValue().split("/")[1]) > 2100) {
					sap.m.MessageToast.show("Date must be <= 12/2100");
				} else {
					//End SR 169431
					sap.m.MessageToast.show("Invalid Exp. date");
					this.getView().byId("idExpDate").setValueState("Error");
				}
			}
			this._enableDisableGiftCards();
		},
		/*Complete Ingenico Device Paymentment*/
		donePaymentIngenicoDevice: function () {
			// Begin of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
			if (sap.ui.getCore().CardReturn === "X" || sap.ui.getCore().CardReturn === "ROP") {
				this.getView().byId("idCCBacktoReturn").setVisible(true);
			} else {
				this.getView().byId("idCCBacktoReturn").setVisible(false);
			}
			// End of ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
			this.getView().byId("idBoltButton").setVisible(this.idBoltButtonVisible);
			this.getView().byId("idIngenicoDeviceButton").setVisible(true);
			this.getView().byId("idIngenicoDevice").setVisible(false);
			this.getView().byId("idBoltData").setVisible(this.idBoltDataVisible);
			this.getView().byId("idBoltInput").setVisible(this.idBoltInputVisible);
			this.getView().byId("idBackupDeviceButton").setVisible(true);
			this.resetIngenicoDevice();
			this._enableDisableGiftCards();
		},
		/*Reset Ingenico Device Payment entries*/
		resetIngenicoDevice: function () {
			this.getView().byId("idCardNumber").setValue("");
			this.getView().byId("idIngenicoDeviceAmount").setValue("");
			//SR 169431- remove default expiration date - chornigold - 2/1/2023
			this.getView().byId("idExpDate").setValue("");

			this.getView().byId("idCardNumber").setValueState("None");
			this.getView().byId("idExpDate").setValueState("None");
			this.getView().byId("idIngenicoDeviceAmount").setValueState("None");
			if (this.getView().getModel("NewCard")) {
				this.getView().getModel("NewCard").setProperty("/", {});
			}
			this._enableDisableGiftCards();
		},

		_enableDisableGiftCards: function () {

			//SR 152070 - limit gift cards for accommodations - chornigold - 8/3/2023
			var sROPNum = "";
			if (this.getModel("ROP")) {
				sROPNum = this.getModel("ROP").getProperty("/Ropnum");
			} else {
				sROPNum = this.getModel("OrderDetailsView").getProperty("/Order/Ropnum");
			}
			var oViewModel = this.getView().getModel("OrderDetailsView");
			// var oOrder = oViewModel.getProperty("/Order");
			var isCheck = this.getView().byId("idCHECKPAY").getSelected();
			if (sROPNum === "20" || sROPNum === "21") {
				// if (oOrder.Ropnum === "20" || oOrder.Ropnum === "21") {
				var oPaymentModel = this.getView().getModel("Payments");
				if (oPaymentModel) {
					var aAppliedList = oPaymentModel.getProperty("/AppliedList"),
						bEnable = true;
					if (aAppliedList) {
						for (var i = 0; i < aAppliedList.length; i++) {
							if (aAppliedList[i].Type !== "GC") {
								bEnable = false;
							}
						}
						if (isCheck) {
							bEnable = false;
						}
						oViewModel.setProperty("/EnableGiftCardInput", false);
						oViewModel.setProperty("/EnableGiftCardApplyButton", false);
						oViewModel.setProperty("/EnableGiftCardApplyFullButton", bEnable);
					}
				}
			} else {
				oViewModel.setProperty("/EnableGiftCardInput", true);
				oViewModel.setProperty("/EnableGiftCardApplyButton", true);
				oViewModel.setProperty("/EnableGiftCardApplyFullButton", true);
			}
			oViewModel.refresh(true);
		},

		/*Reset Ingenico Device Payment entries*/
		resetBackupDevice: function () {
			this.getView().byId("idBDeviceAuthNo").setValue("");
			this.getView().byId("idBDeviceAuthNo").setValueState("None");
			this.getView().getModel("Payments").setProperty("/BDeviceData", {
				Ccins: "DCMC",
				Ccnum: "",
				Datbi: new Date("12/31/9999"),
				Amt: ""
			});
			this.getView().byId("idBDeviceAmount").setValue("");
			this.getView().byId("idBExpDate").setValue("12/9999");
			this.getView().byId("idBDeviceAmount").setValueState("None");
		},
		/*Validate Credit Card*/
		ValidateCreditCardNumber: function () {
			var that = this;

			var manulainput = this.getView().byId("idCardNumber").getVisible();
			var cardNumber = "";
			//SR 89023 - enable previous payments - chornigold - 6/8/2021
			if (manulainput) {
				cardNumber = this.getView().byId("idCardNumber").getValue();
			} else if (this.getView().byId("previousCCPayments") && this.getView().byId("previousCCPayments").getVisible()) {
				cardNumber = this.getView().byId("pCCSelect").getSelectedItem().getText();
				this.getView().byId("pCCExpiration").setValue(that.getModel("Payments").getData().oldPaymentLimits[this.getView().byId(
					"pCCSelect").getSelectedIndex()].expiration);
			} else if (that.getModel("paymentsDropdown").getData().length > 0) {
				cardNumber = this.getView().byId("idSelectCardonFile").getSelectedItem().getText();
				var expirationDate = that.getModel("paymentsDropdown").getData()[this.getView().byId(
						"idSelectCardonFile").getSelectedIndex()].CcValidT,
					expirationString = (('0' + (expirationDate.getMonth() + 1)).slice(-2)) + "/" + expirationDate.getFullYear();
				this.getView().byId("idExpDate").setValue(expirationString);
				//End SR 89023
				// Begin of Srini
			} else {
				cardNumber = this.getView().byId("idSelectCardonFile").getSelectedItem().getText();
			}
			// var IngenicoDeviceCardNumber = this.getView().byId("idCardNumber").getValue();
			//End of Srini
			if (cardNumber.trim() !== "") {
				var oModel = this.getModel("ZFIO_ORDER_SRV");
				oModel.callFunction("/CheckCard", {
					method: "GET",
					urlParameters: {
						"Cctype": "",
						"Ccnumber": cardNumber.trim()
					},
					success: function (oData) {
						if (oData.CheckCard && oData.CheckCard.Valid === "X") {
							var oViewModel = new sap.ui.model.json.JSONModel(oData.CheckCard);
							that.getView().setModel(oViewModel, "NewCard");
						} else {
							sap.m.MessageToast.show("Please enter valid Card Number");
							if (that.getView().getModel("NewCard")) {
								that.getView().getModel("NewCard").setProperty("/", {});
							}
						}
					},
					error: function (oResponse) {
						if (that.getView().getModel("NewCard")) {
							that.getView().getModel("NewCard").setProperty("/", {});
						}
					}
				});
			}
		},
		onlyNumeric: function (oEvent) {
			var s = oEvent.getSource().getValue();
			oEvent.getSource().setValue(s.replace(/[^0-9\.]+/g, ''));

			this.getView().byId("giftValue").setVisible(true);
			if (s.length === 0) {
				this.getView().byId("giftValue").setVisible(false);

			} else {
				this.getView().byId("giftValue").setText("Gift Card number should be 19 digits");
			}

			if (s.length === 19) {
				this.getView().byId("giftValue").setVisible(true);
				this._validateGiftCardNumber(s);
			}
		},
		formatMobileNumber: function (oEvent) {
			var s = oEvent.getSource().getValue();
			s = s.replace(/[^0-9\.]+/g, '');
			if (s.length > 10) {
				s = s.substr(0, 10);
			}
			oEvent.getSource().setValue(s);
		},
		formar2DecimalFloat: function (oEvent) {
			this.onlyNumeric(oEvent);
			var value = oEvent.getSource().getValue();
			if (value.trim() !== "" && !isNaN(value)) {
				oEvent.getSource().setValue(parseFloat(value).toFixed(2));
			}
		},
		formatNotesText: function (note) {
			var aStr = note.split("\n");
			for (var i = 0; i < aStr.length; i++) {
				if (aStr[i].length <= 130) {

				} else if (aStr[i].trim().indexOf(" ") > -1) {
					var formatString = aStr[i];
					for (var j = 130; j < formatString.length;) {
						if (formatString.charAt(j) !== " ") {
							j--;
						} else {
							formatString = this.replaceAt(formatString, j, "\n");
							j = j + 130;
						}
					}
					aStr[i] = formatString;
				} else {
					aStr[i] = aStr[i].substr(0, 130) + "\n" + aStr[i].substr(130);
				}
			}
			return aStr.join("\n").split("\n").join("<NEW_LINE>");
		},
		replaceAt: function (formatString, index, replacement) {
			return formatString.substr(0, index) + replacement + formatString.substr(index + replacement.length);
		},
		validateExpDate: function () {
			var dDate = this.getView().byId("idExpDate").getValue();
			if (dDate.indexOf("/") === -1) {
				if (isNaN(dDate) || dDate.length !== 6) {
					this.getView().byId("idExpDate").setValueState("Error");
					this.getView().byId("idExpDate").setValueStateText("Invalid Date");
					return false;
				}
				dDate = dDate.substr(0, 2) + "/" + dDate.substring(2, 6);
			}
			this.getView().byId("idExpDate").setValue(dDate);
			this.getView().byId("idExpDate").setValueState("None");
			if (dDate.length !== 7) {
				this.getView().byId("idExpDate").setValueState("Error");
				this.getView().byId("idExpDate").setValueStateText("Invalid Date");
				return false;
			}
			if (isNaN(dDate.split("/")[0]) || parseInt(dDate.split("/")[0]) <= 0 || parseInt(dDate.split("/")[0]) > 12) {
				this.getView().byId("idExpDate").setValueState("Error");
				this.getView().byId("idExpDate").setValueStateText("Invalid Month");
				return false;
			}
			if (dDate.split("/")[1] && (isNaN(dDate.split("/")[1]) || dDate.split("/")[1].length != 4)) {
				this.getView().byId("idExpDate").setValueState("Error");
				this.getView().byId("idExpDate").setValueStateText("Invalid Year");
				return false;
			}
			//SR 169431 - remove default expiration date - chornigold - 2/7/2023
			if (dDate.split("/")[1] > 2100) {
				this.getView().byId("idExpDate").setValueState("Error");
				this.getView().byId("idExpDate").setValueStateText("Date must be <= 12/2100");
				return false;
			}
			var dCurrentDate = new Date();
			if (parseInt(dDate.split("/")[1]) < dCurrentDate.getFullYear() || (parseInt(dDate.split("/")[1]) === dCurrentDate.getFullYear() &&
					parseInt(dDate.split("/")[0]) <= (dCurrentDate.getMonth() + 1))) {
				this.getView().byId("idExpDate").setValueState("Error");
				this.getView().byId("idExpDate").setValueStateText("Exp. Date should be future date");
				return false;
			}
			return true;
		},
		//SR 49793 - add Goof Voucher payment - chornigold - 11/24/2020
		onGVChange: function (oEvent) {
			var oldString = oEvent.getSource().getValue();
			var newString = oldString.replace(/[^A-Za-z0-9]/g, "");
			newString = newString.replace(/([A-Za-z0-9]{4})([A-Za-z0-9])/, "$1-$2");
			oEvent.getSource().setValue(newString.substring(0, 9));
		},
		//SR 27034 - enable customer pick up scheduling - chornigold - 12/28/2021
		getScheduledPickUpItems: function () {
			var Items = [],
				oODModel = this.getModel("OD");
			Items = this.getView().byId("idOrdersTable").getItems();
			for (var i = Items.length - 1; i >= 0; i--) {
				var sPath = Items[i].getBindingContext("OD").getPath(),
					item = oODModel.getProperty(sPath);
				if (item.ItemStatus === "Delivery Blocked" || item.ItemStatus === "Item Cancelled" || item.DateType === "Completed" || item.SalessetHdr ===
					"X" || !(item.ShipPoint === "ZZ04" && item.SchDt !== "")) {
					Items.splice(i, 1);
				}
			}
			return Items;
		},
		setLockOnVolume: function (specialDate) {
			var oOrderModel = this.getModel("ZFIO_ORDER_SRV"),
				oODModel = this.getModel("OD"),
				oPayload = {
					"Salesorder": "",
					"LockVolItemSet": []
				},
				that = this,
				oOrder = oODModel.getProperty("/"),
				aItems = this.getScheduledPickUpItems(),
				sPath = "",
				pickUpDate = "";
			if (oOrder.DocNumber) {
				oPayload.Salesorder = oOrder.DocNumber;
			} else {
				oPayload.Salesorder = oOrder.Customer;
			}
			for (var i = 0; i < aItems.length; i++) {
				sPath = aItems[i].getBindingContextPath();
				if (oODModel.getProperty(sPath).Selected) {
					pickUpDate = specialDate.ZdeliveryDate;
				} else {
					pickUpDate = oODModel.getProperty(sPath).SchDt;
				}
				oPayload.LockVolItemSet.push({
					"Salesorder": oPayload.Salesorder,
					"Item": oODModel.getProperty(sPath).ItmNumber.toString(),
					"Zzonename": specialDate.Zzonename,
					"Zzonetype": specialDate.Zzonetype,
					"Pickupdate": pickUpDate,
					"Volume": oODModel.getProperty(sPath).Volum
				});
			}
			oOrderModel.create("/LockVolHeaderSet", oPayload, {
				success: function (oData, sResponse) {},
				error: function (eResponse) {
					that._showMessageBox("Error", "standard", "", JSON.parse(eResponse.responseText).error.message.value, "");
					// oViewModel.setProperty("/busy", false);
					busyDialog.close();
				}
			});
		},
		clearVolumeLocks: function (aItems) {
			//aItems is the items to remove from the payload
			var oOrderModel = this.getModel("ZFIO_ORDER_SRV"),
				oODModel = this.getModel("OD"),
				oPayload = {
					"Salesorder": "",
					"LockVolItemSet": []
				},
				that = this,
				oOrder = oODModel.getProperty("/"),
				aOrderItems = oOrder.Item.results.slice(), //slice makes this a copy of an array by value, not reference
				bStillSend = false;
			if (oOrder.DocNumber) {
				oPayload.Salesorder = oOrder.DocNumber;
			} else {
				oPayload.Salesorder = oOrder.Customer;
			}
			//remove potential payload items that are in the input
			for (var i = aOrderItems.length - 1; i > -1; i--) {
				var sItemNumber = aOrderItems[i].ItmNumber;
				for (var j = 0; j < aItems.length; j++) {
					if (aItems[j].ItmNumber === sItemNumber) {
						//even if we remove an item, if it had an existing zz04 ship date, we still have to send a payload to make sure the lock is released
						if (aOrderItems[i].ShipPoint === "ZZ04" && aOrderItems[i].SchDt && aOrderItems[i].SchDt !== "") {
							bStillSend = true;
						}
						aItems[j].SchDt = null; //clear the schedule date
						aItems[j].DateValue = null; //clear the displayed schedule date as well
						aItems[j].DateType = null; //clear the displayed schedule date as well
						aOrderItems.splice(i, 1);
						break;
					}
				}
			}
			// oViewModel.refresh(true);
			//build the payload of zz04 items that are scheduled
			for (var i = 0; i < aOrderItems.length; i++) {
				if (aOrderItems[i].ShipPoint === "ZZ04" && aOrderItems[i].SchDt && aOrderItems[i].SchDt !== "") {
					oPayload.LockVolItemSet.push({
						"Salesorder": oPayload.Salesorder,
						"Item": aOrderItems[i].ItmNumber.toString(),
						"Zzonename": aOrderItems[i].Zonename,
						"Zzonetype": aOrderItems[i].Zonetype,
						"Pickupdate": aOrderItems[i].SchDt,
						"Volume": aOrderItems[i].Volum
					});
				}
			}
			//we need to send an empty payload if we need to remove all existing locks
			//we know to do this if the items we're removing from the potential payload have a zz04 sch dt 
			if (oPayload.LockVolItemSet.length || bStillSend) {
				that.getView().setBusy(true);
				//Need to create a deferred group for the volume lock because we aren't allowed to have two create operations in one model in one batch call
				//When changing via, this conflicts with order simulate which also is a create method. 
				oOrderModel.setDeferredGroups(["batchVolumeLock"]);
				oOrderModel.create("/LockVolHeaderSet", oPayload, {
					groupId: "batchVolumeLock"
				});
				oOrderModel.submitChanges({
					groupId: "batchVolumeLock",
					// 	oOrderModel.create("/LockVolHeaderSet", oPayload, {
					success: function (oData, sResponse) {
						that.getView().setBusy(false);
						//that._simulateOrder();
					},
					error: function (eResponse) {
						that.getView().setBusy(false);
						// 			that._showMessageBox("Error", "standard", "", JSON.parse(eResponse.responseText).error.message.value, "");
					}
				});
			}
		},
		//End SR 27034
		//SR 117467 - display BobBoost notes - chornigold - 2/22/22
		generateNotesIframe: function (Vbeln, Kunnr, custName, empId, LoginId, orderType) {
			this.Vbeln = Vbeln;
			this.orderType = orderType;
			this.Kunnr = Kunnr;
			this.custName = custName;
			var oDataModel = this.getModel("data");
			// empId = oDataModel.getProperty("/userData/Accnt");
			empId = this.getModel("Header").getProperty("/Accnt");
			LoginId = this.getModel("Header").getProperty("/Bname");
			var format = /[']/;
			if (custName) {
				if (format.test(custName)) {
					custName = custName.replace(/[']/g, '%27');
				} else {
					custName = custName.replace(/[&\/\\#,+()$~%.":*?<>{}]/g, '');
				}
			}
			var header = {
				"alg": "HS256",
				"typ": "JWT"
			}
			var encodedHeaders = btoa(JSON.stringify(header))
				// The second part of the token is the payload, which contains the claims.
				// Claims are statements about an entity (typically, the user) and 
				// additional data. There are three types of claims: 
				// registered, public, and private claims.
			var data = {
				"appId": "bbe2e3fb-2dad-4ed9-9c29-c78ba116b81f",
				"source": "bobsuite",
				"empId": empId,
				"loginId": LoginId
			}
			var encodedPlayload = btoa(JSON.stringify(data))

			// create the signature part you have to take the encoded header, 
			// the encoded payload, a secret, the algorithm specified in the header, 
			// and sign that.
			//const signature = HMACSHA256(`${encodedHeaders}.${encodedPlayload}`, "mysecret")
			//const encodedSignature = btoa(signature)

			var jwt = `${encodedHeaders}.${encodedPlayload}`;
			var token = jwt;

			// var token =
			// 	"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHBJZCI6ImJiZTJlM2ZiLTJkYWQtNGVkOS05YzI5LWM3OGJhMTE2YjgxZiIsInNvdXJjZSI6ImJvYnN1aXRlIiwiZW1wSWQiOiJBODI1NSJ9.F0MJKuK7lBiRGKUuYR1F9RNwuX1VvChIXIXyWLJn9U8";
			var oHtml = this.getView().byId("idBoost");
			var src;
			if (sap.ushell.Container.getLogonSystem().getName() === "EF1") {
				src = "https://bobboost.mybobs.com/orderTimeline?orderNum=" + Vbeln + "&custId=" + Kunnr + "&custName=" + custName +
					"&orderType=" + orderType + "&token=" + token + "";
			} else {
				src = "https://qa-webbobboost.mybobs.com/orderTimeline?orderNum=" + Vbeln + "&custId=" + Kunnr + "&custName=" + custName +
					"&orderType=" + orderType + "&token=" + token + "";
			}
			oHtml.setContent("<iframe src='" + src + "' height='800px' width='100%'></iframe>");
		},
		//End SR 117467
		_openOfferDialog: function (oSource, oView, oObject) {
			var oModel = this.getModel("productOffer");

			//		var iOffer = oObject.IntText.substr(3, oObject.IntText.length);
			var iOffer = oObject.LearnMore;
			var oContextData = oModel.getProperty("/" + iOffer);
			oContextData.months = iOffer;
			if (oObject.IntText !== "") {
				oContextData.line1 = oObject.IntText;
			}
			oContextData.line4 = oContextData.line4.replace("{date}", new Date(Date.now()).toLocaleString().split(',')[0]).toString();

			var oLocalModel = new JSONModel(oContextData);

			if (!this._oPriceOfferDialog) {
				this._oPriceOfferDialog = sap.ui.xmlfragment("com.bobs.BobBazaar.fragments.PriceOffer", this);
				oView.addDependent(this._oPriceOfferDialog);
				jQuery.sap.syncStyleClass("sapUiSizeCozy", oView, this._oPriceOfferDialog);
			}
			this._oPriceOfferDialog.setModel(oLocalModel);
			this._oPriceOfferDialog.openBy(oSource);
		},
		//###SCHINDAM SAVE BOBBOOST Text
		savetext: function (oEvent) {
			//SR ????? - chornigold - 7/26/2022
			// if (this.getModel("Header").getProperty("/Store") === "") {
			// 	this.getStoreList();
			// 	return;
			// }

			if (this.getView().byId("idsaletext").getValue().length > 0) {
				this.save = 'X';
				var sUrl, oUrl;
				var that = this;
				var oDataModel = this.getModel("data");
				var empId = this.getModel("Header").getProperty("/Accnt");

				if (sap.ushell.Container.getLogonSystem().getName() === "EF1") {
					sUrl = "https://appbobboost.mybobs.com/getADuser";
				} else {
					sUrl = "https://qa-appbobboost.mybobs.com/getADuser";
				}

				var request = {
					"impEmp": empId, //"A10011", //
					"external": true
				};
				var response = "";
				$.ajax({
					url: sUrl,
					type: "POST",
					data: JSON.stringify(request),
					dataType: "json",
					contentType: "application/json",
					success: function (data) {
						that.postComment(data);
					},
					error: function () {
						MessageToast.show("Unable to post sales comment");
					},
				});
			} else {
				MessageToast.show("Please Enter Notes");
			}

		},
		postComment: function (data) {
			var oToken = data.result.appToken,
				oModel = this.getModel("customerModel"),
				oUrl;
			var that = this;
			if (sap.ushell.Container.getLogonSystem().getName() === "EF1") {
				oUrl = "https://appbobboost.mybobs.com/api/Customer360/postComment";
			} else {
				oUrl = "https://qa-appbobboost.mybobs.com/api/Customer360/postComment";
			}
			if (that.Vbeln === undefined || that.Vbeln === "") {
				that.Vbeln = '';
			}
			var storeName = that.getModel("Header").getProperty("/StoreName");
			var refuser = that.getModel("Header").getProperty("/Refuser");

			if (!storeName) {

				if (refuser) {
					if (refuser.startsWith('AC')) {
						storeName = "Accounting";
					} else if (refuser.startsWith('DC')) {
						storeName = "Distribution Center";
					} else if (refuser.startsWith('FL')) {
						storeName = "Floater"
					} else if (refuser.startsWith('IT')) {
						storeName = "Information Technology"
					} else if (refuser.startsWith('SO')) {
						storeName = "Store Operations"
					} else {
						storeName = "Customer Care";
					}

				} else {
					storeName = "Customer Care";
				}

			}

			//SR ????? 
			var oPayload = {
				"comment": this.getView().byId("idsaletext").getValue(),
				"customerNbr": that.Kunnr, // that.sKunnr,
				"customerNm": that.custName, //that.getModel("data").getProperty("/customerData/details/Name"),
				"orderNbr": that.Vbeln,
				"gxID": that.getModel("Header").getProperty("/Bname"),
				"gxName": that.getModel("Header").getProperty("/Name1"),
				"gxClass": "",
				"profitCenterNbr": that.getModel("Header").getProperty("/Store"),
				"profitCenterNm": storeName
			};
			$.ajax({
				url: oUrl,
				type: "POST",
				headers: {

					"Authorization": "Bearer " + oToken
				},
				data: JSON.stringify(oPayload),
				dataType: "json",
				contentType: "application/json",

				success: function (data) {
					MessageToast.show("Sales comment has been posted");
					// var CName = that.getModel("data").getProperty("/customerData/details/Name");
					var EmpId = that.getModel("Header").getProperty("/Accnt");
					that.generateNotesIframe(that.Vbeln, that.Kunnr, that.custName, EmpId, "", that.orderType);
					that.getView().byId("idsaletext").setValue('');
					that.clearNoteText();
				},
				error: function (err) {
					MessageToast.show("Unable to post sales comment");
					return;
				}
			});
		},

		clearNoteText: function () {
			var that = this;
			if (that.check === 'SaveNotes') {
				that.view = '';
				that.check = '';

			} else {

				if (that.view === 'Order' && that.check === "onEditPress") {
					that.view = '';
					that.onEditPress2();
				}
				if (that.view === 'Order' && that.check === "navToCustomer") {
					that.view = '';
					that.navToCustomer2();
				}

				if (that.view === 'OrderChange') {

					that.view = '';
					that.byId("idIconTabBarNoIcons").setSelectedKey(that.tab);
					that.byId("NotesIconTab").setSelectedKey(that.tab);
				}
				if (that.check === 'O1') {
					that.check = '';
					that.byId("idNotesTab").setSelectedKey(that.tab);
					that.getView().byId("idsaletext").setValue('');

				} else {
					if (that.check === 'B1') {
						that.SearchZendeskTickets2();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else if (that.check === 'Continue') {
						that.ContinueFromNotes2();
						that.check = '';
					} else if (that.check === 'SaveNotes') {
						that.check = '';
					} else if (that.check === 'B2') {
						that.gotoOrderDetail2();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else if (that.check === 'B3') {
						that.handleAppyFinPress2();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else if (that.check === 'B4') {
						that.openDelivery();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else if (that.check === 'B5') {
						that.handleEditPress2();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else if (that.check === 'B6') {
						that.goBack2();
						that.check = '';
						that.getView().byId("idsaletext").setValue('');
					} else {
						if (that.tab !== undefined) {
							that.getView().byId("idNotesSegmentedButton").setSelectedKey(that.tab);
							that.byId("idIconTabBarNoIcons").setSelectedKey(that.tab);
						}
						that.getView().byId("idsaletext").setValue('');
					}
				}
			}
		},

		warningMessage: function (oEvent) {
			var that = this;

			if (this.getView().byId("idsaletext").getValue().length > 0) {
				var that = this;
				that.action = 'X';
				if (that.view === 'Order') {
					// that.byId("idNotesTab").setSelectedKey("Sale");
				} else if (that.view === 'OrderChange') {
					that.byId("idIconTabBarNoIcons").setSelectedKey("Notes");
					that.byId("NotesIconTab").setSelectedKey("Sale");
				} else {
					that.getView().byId("idNotesSegmentedButton").setSelectedKey('ContactTimeline');
				}
				sap.m.MessageBox.warning(
					"Comment not saved. Do you wish to continue?", {
						// actions: [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
						actions: ["Save your comment", "Return to your comment"],
						styleClass: "sapUiSizeCompact",
						title: "Comments",
						onClose: function (sAction) {
							if (sAction === "Return to your comment") {
								// if (sAction === sap.m.MessageBox.Action.NO) {
								if (that.view === 'Order') {
									that.byId("idNotesTab").setSelectedKey("Sale");
								} else if (that.view === 'OrderChange') {
									that.byId("NotesIconTab").setSelectedKey("Sale");
								} else {
									that.getView().byId("idIconTabBarNoIcons").setSelectedKey('notes');
									that.getView().byId("idNotesSegmentedButton").setSelectedKey('ContactTimeline');
									if (that.check === 'B1' || that.check === 'B2' || that.check === 'B3' || that.check === 'B4' || that.check === 'B5') {
										that.action = 'X';
									} else {
										that.action = 'Y';
									}
								}
							} else if (sAction === "Save your comment") {
								// } else if (sAction === sap.m.MessageBox.Action.YES) {
								that.savetext();

							}
						}.bind(this)
					}
				);

			}

		},
		SaveNotes: function () {
			this.check = 'SaveNotes';
			this.savetext();
		},
		//###SCHINDAM SAVE BOBBOOST Text
		// SCHINDAM TR#69990 BobDesk  Link to PDP at Item level 
		MaterialPress: function (oEvent) {
			if (sap.ushell && sap.ushell.Container) {
				var url = window.location.href.split("#")[0] + "#ZSEMPRODUCTS-display&/Product/" + oEvent.getSource().getText();
				sap.m.URLHelper.redirect(url, true);
			}
		},
		// SCHINDAM TR#69990 BobDesk  Link to PDP at Item level
		ExportTable: function (oTable, oModel) {

			var sReport = "",
				sTitle, oTitle;
			if (oTable.mBindingInfos.items) {
				sReport = oTable.mBindingInfos.items.path.toString();
				if (sReport.length === 1) {
					oTitle = "ChageLog";
				} else {
					sTitle = sReport.split('/', 2);
					oTitle = sTitle[1];
				}
			} else if (oTable.mBindingInfos.rows) {
				sReport = oTable.mBindingInfos.rows.path.toString();
				if (sReport.length === 1) {
					sTitle = "ChageLog";
				} else {
					sTitle = sReport.split('/', 2);
					oTitle = sTitle[1];
				}
			}

			var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var oExportCols = this.getModel("exportCols");
			var sPath = "";
			var aTableCols;
			if (sReport.length === 1) {
				sPath = "/ChangeLog";
				aTableCols = oExportCols.getProperty(sPath);
			} else {
				sPath = sReport.split("/")[1];
				aTableCols = oExportCols.getProperty("/" + sPath);
			}

			var aCols = [];

			for (var i = 0; i < aTableCols.length; i++) {
				if (aTableCols[i].columnType === "Text") {
					aCols.push({
						name: oBundle.getText(aTableCols[i].columnText),
						template: {
							content: "{" + aTableCols[i].column + "}"
						}
					});
				}
				if (aTableCols[i].columnType === "Custom") {
					aCols.push({
						name: oBundle.getText(aTableCols[i].columnText),
						template: {
							content: {
								path: aTableCols[i].column,
								formatter: function (sValue) {
									if (sValue === "X") {
										return "Completed (X)";
									} else {
										return "In process (A)";
									}
								}
							}
						}
					});
				} else if (aTableCols[i].columnType === "Date") {
					aCols.push({
						name: oBundle.getText(aTableCols[i].columnText),
						template: {
							content: {
								path: aTableCols[i].column,
								formatter: function (sDate) {
									if (sDate) {
										var dateFormatter = DateFormat.getDateInstance({
											style: "medium",
											pattern: "MM/dd/yyyy",
											UTC: true
										});
										var sRDate = dateFormatter.format(sDate);
										return sRDate;
									} else {
										return sDate;
									}
								}
							}
						}
					});
				} else if (aTableCols[i].columnType === "Time") {
					aCols.push({
						name: oBundle.getText(aTableCols[i].columnText),
						template: {
							path: aTableCols[i].column,
							type: 'sap.ui.model.odata.type.Time',
							formatOptions: {
								pattern: 'HH:mm:ss'
							}
						}
					});
				}
			}
			var oExport = new Export({
				exportType: new ExportTypeCSV({
					separatorChar: ","
				}),
				models: oModel,
				rows: {
					path: sReport
				},
				columns: aCols
			});
			oExport.saveFile(oTitle).catch(function (oError) {
				MessageBox.error("Error when downloading data. Browser might not be supported!\n\n" + oError);
			}).then(function () {
				oExport.destroy();
			});
		},
		_ValidateOverRefund: function (sCall) { //BW2P

			var oCModel = this.getModel("customerModel"),
				oDataModel = this.getModel("data"),
				oModel,
				that = this,
				aPayments = this.getView().getModel("Payments").getProperty("/"),
				aFilters = [],
				OD = this.getView().getModel("OD").getProperty("/");
			aFilters.push(
				new Filter("RopNum", FilterOperator.EQ, this._oRouterArgs.Search.ROP)
			);
			aFilters.push(
				new Filter("OrderNo", FilterOperator.EQ, this._oRouterArgs.Search.ReferenceOrderNumber)
			);
			aFilters.push(
				new Filter("OrderType", FilterOperator.EQ, this._oRouterArgs.Search.OrderType)
			);
			if (sCall === "FI") {
				oModel = this.getModel("ZFIO_ORDER_SRV");
			} else {
				oModel = this.getModel("ZFIO_ROPS_SRV");
			}
			oModel.read("/ValidateBwpSet", {
				filters: aFilters,
				success: function (data) {

					//SR 197285 - chornigold - 10/20/2023
					//we shouldnt even be calling this functionality when there are no BW2P account but we are and it's easier to jsut return when there is no data
					if (!data.results.length) {
						that.getView().byId("PaymentIconTab").setBusy(false);
						sap.m.MessageToast.show("No accounts found. Please update Customer Master.");
						return;
					}
					if (data.results[0].Message.length !== 0) {
						sap.m.MessageToast.show(data.results[0].Message);
					}

					var BWTP = [];
					for (var x = 0; x < data.results.length; x++) {
						BWTP.push({
							Ccnum: data.results[x].Ccnum,
							Kunnr: "",
							LenderName: data.results[x].CardName.toUpperCase(),
							Opentobuy: data.results[x].RemaingAmt,
							Refcctype: "",
							StoreCredit: "",
							CcType: data.results[x].PayDesc,
							status: "open",
							PayDesc: data.results[x].PayDesc,
							Card: data.results[x].Card
						});
					}
					that.getView().byId("idTermBWTPSelect").setVisible(false);
					that.getView().byId("idTermBWTPText").setVisible(true);
					that.setOpen2BuySetData(oDataModel, BWTP);
					that.noCcTypeClear = "X";
				},
				error: function (eResponse) {
					return "";
				}
			});
		},

		// SCHINDAM Begin TR_#144938# Add validation to not allow over refund to BWTP 
		validateBWTP: function (oModel, BW2P) {

			var that = this;
			var aFilters = [];
		
			aFilters.push(
				new Filter("OrderNo", FilterOperator.EQ, this._oRouterArgs.Search.ReferenceOrderNumber)
			);
			aFilters.push(
				new Filter("OrderType", FilterOperator.EQ, this._oRouterArgs.Search.OrderType)
			);
			oModel.read("/ValidateBwpSet", {
				filters: aFilters,
				success: function (data) {
					if (that.createOrderBWTP === "X") {
						var sKey = BW2P.Card.slice(0, 3);
						var BWAmount = BW2P.Amount;
					} else if (that.createOrderFullBWTP === "X") {
						var sKey = BW2P.Card.slice(0, 3);
						var BWAmount = that.FullAmount;
					} else if (that.createROPBWTP === "X") {
						var sKey = BW2P.Card.slice(0, 3);
						var BWAmount = BW2P.Amount;
					} else if (that.createROPFullBWTP === "X") {
						var sKey = BW2P.Card.slice(0, 3);
						var BWAmount = that.FullAmount;
					} else {
						var sKey = that.getView().byId("idAccountType").getSelectedKey().slice(0, 3);
						var BWAmount = that.getView().byId("idBWAmount").getValue();
					}
					var Amount = parseFloat(BWAmount).toFixed(3);
					var BalanceDue = that.getModel("Payments").getProperty("/").BalanceDue;
					var Balance = parseFloat(BalanceDue).toFixed(3);
					if (!data.results[0]) {
						return;
					}
					if (data.results[0].Message.length !== 0) {
						that.createOrderBWTP = "";
						that.createOrder = "";
						sap.m.MessageToast.show(data.results[0].Message);
						return;
					} else {

						for (var i = 0; i < data.results.length; i++) {
							if (sKey === data.results[i].Card.slice(0, 3)) {
								// Added by schindam on 10/20/2022 if statement 160039 Unable to Apply Payments for ZCR
								var oPayment = that.getModel("Payments").getProperty("/");
								if (oPayment.BW2P.length > 0) {
									var lineBalance = oPayment.BW2P[i].Balance;
									if (parseFloat(Balance) > parseFloat(lineBalance)) {
										Balance = parseFloat(lineBalance);
									}
								}
								// if (+Amount <= +data.results[i].RemaingAmt && +Balance <= +data.results[i].ZfwRmainAmt) {
								if (oPayment.BW2P.length) {
									if (+Amount <= +parseFloat(oPayment.BW2P[i].Balance).toFixed(2) && +Balance <= +parseFloat(oPayment.BW2P[i].Balance).toFixed(
											2)) {
										if (that.createOrderBWTP === "X") {
											that.createOrderBWTP = "";
											that.addPaymentBW2Pay();
											return;
										} else if (that.createOrderFullBWTP === "X") {
											that.createOrderFullBWTP = "";
											that.addFullPaymentBW2Pay();
											return;

										} else if (that.createOrder === "X") {
											that.createOrder = "";
											that.PaymentNewBW2P(BWAmount);
											return;
										} else if (that.createROPBWTP === "X") {
											that.createROPBWTP = "";
											that.addPaymentBW2Pay();
											return;
										} else if (that.createROPFullBWTP === "X") {
											that.createROPFullBWTP = "";
											that.addFullPaymentBW2Pay();
											return;
										} else if (that.createROP === "X") {
											that.createROP = "";
											that.PaymentNewBW2P();
											return;
										}
									} else {
										that.createOrderBWTP = "";
										that.createOrder = "";
										that.createROPBWTP = "";
										that.createROP = "";
										that.createROPFullBWTP = "";
										sap.m.MessageToast.show("Amount of refund is greater than the original Bobs Way to Pay amount charged");
										return;
									}
								} else {
									//sap.m.MessageToast.show("Please click 'Get Bobs Way to Pay' button, to appply this amount.");

								}

							}
						}
						if (that.createOrderBWTP === "X") {
							that.createOrderBWTP = "";
							that.addPaymentBW2Pay();
							return;
						} else if (that.createOrderFullBWTP === "X") {
							that.createOrderFullBWTP = "";
							that.addFullPaymentBW2Pay();
							return;
						} else if (that.createOrder === "X") {
							that.createOrder = "";
							that.PaymentNewBW2P(BWAmount);
							return;
						} else if (that.createROPBWTP === "X") {
							that.createROPBWTP = "";
							that.addPaymentBW2Pay();
							return;
						} else if (that.createROPFullBWTP === "X") {
							that.createROPFullBWTP = "";
							that.addFullPaymentBW2Pay();
							return;
						} else if (that.createROP === "X") {
							that.createROP = "";
							//that.addNewPaymentBW2Pay();
							that.PaymentNewBW2P();

							return;
						}
					}
				},
				error: function (eResponse) {
					return "";
				}

			});

		},
		// SCHINDAM End TR_#144938# Add validation to not allow over refund to BWTP		

		//SCHINDAM Begin TR#145452  Add PO Validation for ZRAC/ZRP

		GetLenderName: function (sOrderType, Site, Regio) {
			var oOrderModel = this.getModel("ZFIO_ORDER_SRV"),
				oViewModel = this.getModel("CartView"),
				oDataModel = this.getModel("data"),
				aFilter = [],
				that = this;
			aFilter = [new Filter("Auart", FilterOperator.EQ, sOrderType), new Filter("Werks", FilterOperator.EQ, Site),
				new Filter("Regio", FilterOperator.EQ, Regio)
			];
			oOrderModel.read("/PoValidateSet", {
				filters: aFilter,
				success: function (oData) {
					for (var i = 0; i < oData.results.length; i++) {
						if (oData.results[i].Zdefault1 = "X") {
							that.lenderName = oData.results[i].Pmid1;
						}
					}
					busyDialog.close();
				},
				error: function (eResponse) {
					busyDialog.close();
				}
			});
		},

		livechangePo: function (oEvent) {
			var sOrderType = this.getView().getModel("OD").getProperty("/").OrderType;
			if (sOrderType === "ZRAC" || sOrderType === "ZRP") {
				var value = oEvent.getSource().getValue();
				// .replace(/[^\d.-]/g, '');
				if (value.length !== 0) {
					this.ValidatePo(oEvent, value);
				}
			}

		},

		ValidatePo: function (oEvent, value) {
			var that = this;
			var error = '';
			if (that.lenderName === "AFF") {
				if (value.length === 1) {
					if (value !== "1") {
						error = "X";
					}
				}

			}
			// 	if (value.length > 12) {
			// 		value = value.slice(0, 12);
			// 	}

			// 	var pattern, pattern2, error;
			// 	//First character validating
			// 	if (value.length === 1) {
			// 		// this.PoValidate();
			// 		if (value !== "1") {
			// 			error = "X";
			// 		}
			// 	}
			// 	// second character validating
			// 	if (value.length === 2) {
			// 		pattern = pattern2 = /1-/;
			// 	}
			// 	if (value.length > 1 && value.slice(1, 2) !== '-') {
			// 		error = "X";
			// 	}
			// 	// Third character validating
			// 	if (value.length === 3) {
			// 		pattern = pattern2 = /1-[0-9]{1}/;
			// 	}
			// 	// Fourth character validating
			// 	if (value.length === 4) {
			// 		pattern = pattern2 = /1-[0-9]{2}/;
			// 	}
			// 	// Fifth character validating
			// 	if (value.length === 5) {
			// 		pattern = pattern2 = /1-[0-9]{3}/;
			// 	}
			// 	// Sixth character validating
			// 	if (value.length === 6) {
			// 		pattern = pattern2 = /1-[0-9]{4}/;
			// 	}
			// 	// Seventh character validating
			// 	if (value.length === 7) {
			// 		pattern = pattern2 = /1-[0-9]{5}/;
			// 	}
			// 	// Eight character validating
			// 	if (value.length === 8) {
			// 		pattern = pattern2 = /1-[0-9]{6}/;
			// 	}

			// 	if (value.length === 10) {
			// 		pattern = /1-[0-9]{6}-[0-9]{1}/;
			// 		pattern2 = /1-[0-9]{7}-/;
			// 	}
			// 	if (value.length === 11) {
			// 		pattern = pattern2 = /1-[0-9]{7}-[0-9]{1}/;
			// 	}
			// 	if (value.length === 12) {
			// 		pattern = pattern2 = /1-[0-9]{7}-[0-9]{2}/;
			// 	}
			// 	if (pattern) {
			// 		if (!(pattern.test(value)) && !(pattern2.test(value))) {
			// 			value = value.slice(0, value.length - 1);
			// 			error = "X";
			// 		}
			// 	}
			//}
			if (that.lenderName === "PROGRESSIVE") {
				var value = oEvent.getSource().getValue().replace(/[^\d]/g, '');
				if (value.length > 10) {
					error = 'X';
				}
			}
			if (that.lenderName === "ANOW") {
				var value = oEvent.getSource().getValue().replace(/[^a-z0-9]/gi, '');
				if (value.length > 8) {
					error = 'X';
				}
				if (value.length === 8) {
					var value2 = oEvent.getSource().getValue();
					if (value2.match(/^[A-Z]+$/)) {
						error = "X";
					}
					if (value2.match(/^[0-9]+$/)) {
						error = "X";
					}
					if (value2.match(/^[a-z]+$/)) {
						error = "X";
					}
					if (value2.match(/^[A-Za-z]+$/)) {
						error = "X";
					}

				}
			}
			if (error) {
				that.error = 'X';
				that.getView().byId("idInputPurchNoC").setValueState("Error");
				that.getView().byId("idInputPurchNoC").setValueStateText("Invalid BWTP lease/contract format.Please correct before proceeding.");
				// value = value.slice(0, value.length);
				oEvent.getSource().setValue(value);
				return false;
			} else {
				that.error = '';
				that.getView().byId("idInputPurchNoC").setValueState("None");

			}
			oEvent.getSource().setValue(value);
		},
		//SCHINDAM End TR#145452  Add PO Validation for ZRAC/ZRP

		//SCHINDAM Begin TR#145452  Add PO Validation for ZRAC/ZRP
		saveOrderpoValidate: function () {
			var sOrderType = this.getView().getModel("OD").getProperty("/").OrderType;
			var that = this;

			if (sOrderType === "ZRAC" || sOrderType === "ZRP") {
				var po = this.getView().byId("idInputPurchNoC").getValue().trim();
				if (that.lenderName === "ANOW" && po.length !== 8) {
					that.error = 'X';
				}

				if (that.lenderName === "AFF") {
					if (po.length >= 1) {
						that.error = '';
					} else {
						that.error = 'X';
					}

				}
				// Added by schindam on 10/20/2022 length added 8 to 10
				if (that.lenderName === "PROGRESSIVE" && (po.length < 8 || po.length > 10)) {
					that.error = 'X';
				}

				if (that.error === "X") {
					that.getView().byId("idInputPurchNoC").setValueState("Error");
					that.getView().byId("idInputPurchNoC").setValueStateText("Invalid BWTP lease/contract format.Please correct before proceeding.");
					sap.m.MessageToast.show("Invalid BWTP lease/contract format.Please correct before proceeding.");
					that.error === "";
					that.emsg = "X";
					return;
				}
			}
		},
		//SCHINDAM End TR#145452  Add PO Validation for ZRAC/ZRP

		// SCHINDAM Begin TR_#144938# Add validation to not allow over refund to BWTP 
		GetBWTPbutton: function (oModel, oViewModel, results) {
			var that = this;
			var aFilters = [];
			aFilters.push(
				new Filter("OrderNo", FilterOperator.EQ, this._oRouterArgs.Search.ReferenceOrderNumber)
			);
			aFilters.push(
				new Filter("OrderType", FilterOperator.EQ, this._oRouterArgs.Search.OrderType)
			);
			oModel.read("/ValidateBwpSet", {
				filters: aFilters,
				success: function (data) {
					if (data.results[0].Message.length !== 0) {
						sap.m.MessageToast.show(data.results[0].Message);
					}
					var BWTP = [];
					for (var x = 0; x < data.results.length; x++) {
						BWTP.push({
							Ccnum: data.results[x].Ccnum,
							Kunnr: "",
							LenderName: data.results[x].CardName.toUpperCase(),
							Opentobuy: data.results[x].RemaingAmt,
							Refcctype: "",
							StoreCredit: "",
							CcType: data.results[x].PayDesc,
							status: "open",
							PayDesc: data.results[x].PayDesc,
							Card: data.results[x].Card
						});
					}
					that.getView().byId("idTermBWTPSelect").setVisible(false);
					that.getView().byId("idTermBWTPText").setVisible(true);
					that.setOpen2BuySetData(oViewModel, BWTP);
					that.noCcTypeClear = "X";
				},
				error: function (eResponse) {
					return "";
				}

			});
		},
		// SCHINDAM End TR_#144938# Add validation to not allow over refund to BWTP
		// SCHINDAM Begin SR155995# BobDesk Enhancement- Restrict ability to remove Pending Review blck

		getAssociateRefuser: function (callBack) {
			var oModel = this.getModel("ZFIO_ASSOCIATE_SRV");
			var that = this;
			oModel.read("/AssociateSet('')", {
				urlParameters: {
					"$expand": "AssoStore"
				},
				success: function (oData) {
					that.Refuser = "";
					if (oData.Refuser === "CC_TEAM" || oData.Refuser === "CC_TEAMLEAD" || oData.Refuser === "CC_TEAMSPV") {
						that.Refuser = "X";
					}
					callBack();
				},
				error: function (eResponse) {}
			});
		},
		// SCHINDAM End SR155995# BobDesk Enhancement- Restrict ability to remove Pending Review block -
		//SR 157768 - Routing Add On Process - chornigold - 11/7/2022
		getQLCCodes: function () {
			var oOrModel = this.getModel("ZFIO_ORDER_SRV"),
				that = this,
				oDModel = this.getModel("data"),
				OD = this.getModel("OD").getProperty("/"),
				aFilters = [];
			aFilters.push(
				new Filter("Auart", FilterOperator.EQ, OD.OrderType)
			);
			aFilters.push(
				new Filter("RefdocCat", FilterOperator.EQ, OD.RefdocCat)
			);
			oOrModel.read("/QolcCodesListSet", {
				filters: aFilters,
				success: function (oData) {
					//add blank qlc code
					oData.results.unshift({
						"Auart": oData.results[0].Auart,
						"QolcReason": "",
						"RefdocCat": oData.results[0].RefdocCat,
						"Vtext": ""
					});

					var oModel = {
						"QLCCodes": oData.results,
						"SelectedKey": ""
					};
					that.getView().setModel(new JSONModel(oModel), "QLCCodeModel");
				},
				error: function (oData) {

				}
			});
		},
		validateEmail: function (mail) {

			if (mail.toString().trim()) {
				if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(mail)) {
					return true;
				} else {
					MessageToast.show("You have entered an invalid email address!");
					return false;
				}

			} else {
				MessageToast.show("You have entered an invalid email address!");
				return false;
			}

		},
		setScheduleQLC: function (oEvent) {
			var oScheduleModel = this._oSchedule.getModel("Schedule"),
				specialDates = [];
			if (oEvent.getSource().getSelectedKey() !== "") {
				oScheduleModel.setProperty("/Zdelcat", "RAP");
				this.getSchedulingDate();

			} else {
				// sap.ui.getCore().byId("Schedule--delCatSel").setSelectedKey();
				var sDefault = this.getModel("calTypeModel").getProperty("/calTypes")[0].key;
				oScheduleModel.setProperty("/Zdelcat", sDefault);
				// for (var i = 0; i < this.specialDates.length; i++) {
				// 	if (this.specialDates[i].Zdelcat === sDefault) {
				// 		specialDates.push(this.specialDates[i]);
				// 	}
				// }
				// this._oSchedule.getModel("Schedule").setProperty("/specialDates", specialDates);
				this.getSchedulingDate();
			}
		},
		//Krishnakant -02112023 - Accomodation/Concession Linnks in Related Order -Start
		onAdjustmentLinkPress: function (oEvent) {
			this.getAccomodationDetails("A");
		},
		onPostPGILinkPress: function (oEvent) {
			this.getAccomodationDetails("B");
		},
		onRefundLinkPress: function (oEvent) {
			this.getAccomodationDetails("C");

		},
		getAccomodationDetails: function (type) {

			var sType = type === "A" ? "Accommodation" : "Keep As-Is Adjustment",
				oViewModel = this.getModel("OrderDetailsView"),
				oZFIO_ROPS_SRVModel = this.getModel("ZFIO_ROPS_SRV"),
				that = this;
			this.getView().setBusy(true);
			oZFIO_ROPS_SRVModel.read("/OrderHistorySet", {
				filters: [
					new Filter("DocNumber", FilterOperator.EQ, this.OrderData.RefDoc),
					new Filter("Refundtype", FilterOperator.EQ, type)
				],
				success: function (oData, sResponse) {
					//get items in step 3 or 4 or whatever or get items in order details
					//if component controller === orderdetails
					//get items from od.items or whatever
					if (sType === "Keep As-Is Adjustment") {
						var relevantItems = that.getModel("OD").getProperty("/Item/results"),
							filteredResults = [];
						for (var i = 0; i < oData.results.length; i++) {
							for (var j = 0; j < relevantItems.length; j++) {
								if (parseInt(oData.results[i].ItmNumber) === relevantItems[j].ItmNumber) {
									filteredResults.push(oData.results[i]);
									break;
								}
							}
						}
						oData.results = filteredResults;
					}
					oViewModel.setProperty("/AccomodationsRefundsSet", oData.results);
					oViewModel.setProperty("/AccomodationsRefundsTitle", sType);
					if (oData.results.length) {
						that._OpenAccRefDialog(sType);
					} else {
						MessageToast.show("No " + sType + " Records Found.");
					}
					that.getView().setBusy(false);
					oViewModel.refresh(true);
				},
				error: function (eResponse) {
					that.showErrorMessage(JSON.parse(eResponse.responseText).error.message.value, function () {
						that.getView().setBusy(false);
						window.history.back();
					});
				}
			});
		},
		_OpenAccRefDialog: function (type) {
			if (!this._oAccRefDialog) {
				this._oAccRefDialog = sap.ui.xmlfragment("AccRef", "com.bobs.BobBazaar.fragments.Accommodation", this);
				this._oAccRefDialog.addStyleClass("sapUiSizeCompact");
				this.getView().addDependent(this._oAccRefDialog);
			}
			this._oAccRefDialog.open();
		},
		closeAccomodationDialog: function (oEvent) {
			this._oAccRefDialog.close();
		},
		openConcessionDialog: function (oEvent) {
			this.getModel("OrderDetailsView").setProperty("/ConcessionRefundsSet", []);
			this._OpenConccRefDialog("C");
		},
		_OpenConccRefDialog: function (type) {
			this.getConcessionData(type);
			if (!this._oConccRefDialog) {
				this._oConccRefDialog = sap.ui.xmlfragment("AccRef", "com.bobs.BobBazaar.fragments.Concessions", this);
				this._oConccRefDialog.addStyleClass("sapUiSizeCompact");
				this.getView().addDependent(this._oConccRefDialog);
			}
			this._oConccRefDialog.open();
		},
		closeConccDialog: function (oEvent) {
			this._oConccRefDialog.close();
		},
		getConcessionData: function (type) {
			var oViewModel = this.getModel("OrderDetailsView"),
				that = this,
				oCModel = this.getModel("customerModel");
			oViewModel.setProperty("/busy", true);

			var sDocNumber = oViewModel.getData().Order.DocNumber,
				sOrderType = oViewModel.getData().Order.OrderType;
			oCModel.read("/CustomerSet" + "('" + that.sKunnr + "')/CustOrder", {
				filters: [
					new Filter("OrdType", FilterOperator.EQ, "ZCR"),
					new Filter("DocNumber", FilterOperator.EQ, sDocNumber),
					new Filter("Source", FilterOperator.EQ, type)
				],
				success: function (oData) {
					var aItems = oData.results;
					var iGiftItems = 0,
						iRefund = 0,
						iAmount = 0,
						iCuarAmount = 0,
						iAccommodation = aItems.length;
					for (var i = 0; i < aItems.length; i++) {
						if (aItems[i].GiftAmt !== undefined && aItems[i].GiftAmt !== "") {
							iGiftItems = (parseFloat(iGiftItems) + parseFloat(aItems[i].GiftAmt)).toFixed(2);
						}
						if (aItems[i].OrderValue !== undefined && aItems[i].OrderValue !== "") {
							iAmount = (parseFloat(iAmount) + parseFloat(aItems[i].OrderValue)).toFixed(2);
						}
						if (aItems[i].RefundAmt !== undefined && aItems[i].RefundAmt !== "") {
							iRefund = (parseFloat(iRefund) + parseFloat(aItems[i].RefundAmt)).toFixed(2);
						}
						if (aItems[i].CuarAmt !== undefined && aItems[i].CuarAmt !== "") {
							iCuarAmount = (parseFloat(iCuarAmount) + parseFloat(aItems[i].CuarAmt)).toFixed(2);
						}
					}
					oViewModel.setProperty("/ConcessionRefundsSet", aItems);
					oViewModel.setProperty("/busy", false);
				},
				error: function (eError) {
					oViewModel.setProperty("/ConcessionRefundsSet", []);
					oViewModel.setProperty("/busy", false);
				}
			});
		},
		onRowShiftActionConcession: function (oEvent) {

			var oSource = oEvent.getSource(),
				oRow = oSource.getParent().getParent(),
				sDocNo = "",
				oTable = "",
				sOrderType = oSource.getBindingContext("OrderDetailsView").getObject().OrdType;

			oTable = oEvent.getSource().getParent().getParent().getParent();
			sDocNo = oRow.getBindingContext("OrderDetailsView").getObject().DocNumber;

			var aItems = oTable.getItems(),
				index = 0,
				that = this;
			for (var i in aItems) {
				if (aItems[i].getBindingContextPath() === oRow.getBindingContextPath()) {
					index = i;
				}
			}
			if (!this.childTableCount) {
				this.childTableCount = 1;
			} else {
				this.childTableCount++;
			}
			if (oSource.getSrc() === "sap-icon://navigation-right-arrow") {
				oSource.setSrc("sap-icon://navigation-down-arrow");
				var oItemTemplate = new sap.m.ColumnListItem({
					cells: [
						new sap.m.Text({
							text: "{= parseInt(${customerModel>ItmNumber})}"
						}),
						new sap.m.Text({
							text: "{customerModel>Article}"
						}),
						new sap.m.Text({
							text: "{customerModel>ArtDescr}"
						}),
						new sap.m.Text({
							text: "{customerModel>BillOfMat}"
						}),
						new sap.m.Text({
							text: "{customerModel>GoofText}"
						}),
						new sap.m.Text({
							text: "{= parseInt(${customerModel>ReqQty})}"
						}),
						new sap.m.Text({
							text: "{customerModel>ShipMthd}"
						}),
						new sap.m.Text({
							text: "{customerModel>ShipStatus}"
						}),
						new sap.m.Text({
							text: "{path:'customerModel>SchDate', type:'sap.ui.model.type.Date', formatOptions: { pattern: 'MM/dd/yyyy' , strictParsing: true,UTC: true}}"
						})
					]
				});
				var width = window.innerWidth - 100;
				var oNewTable = new sap.m.Table({
					width: "750px",
					columns: [
						new sap.m.Column({
							header: new sap.m.Text({
								text: "ITEM #"
							}),
							width: "2rem"
						}),
						new sap.m.Column({
							minScreenWidth: "Tablet",
							demandPopin: true,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "ARTICLE"
							}),
							width: "5rem"
						}), new sap.m.Column({
							minScreenWidth: "Desktop",
							demandPopin: true,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "DESCRIPTION"
							}),
							width: "8rem"
						}), new sap.m.Column({
							minScreenWidth: "Tablet",
							visible: false,
							demandPopin: true,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "Bill Of Mat."
							}),
							width: "1rem"
						}), new sap.m.Column({
							minScreenWidth: "Tablet",
							demandPopin: true,
							visible: false,
							popinDisplay: sap.m.PopinDisplay.Inline,
							hAlign: "Center",
							header: new sap.m.Text({
								text: "GOOF"
							}),
							width: "3rem"
						}),
						new sap.m.Column({
							minScreenWidth: "Tablet",
							demandPopin: true,
							popinDisplay: sap.m.PopinDisplay.Inline,
							hAlign: "Center",
							header: new sap.m.Text({
								text: "QTY"
							}),
							width: "3rem"
						}),
						new sap.m.Column({
							minScreenWidth: "Desktop",
							demandPopin: true,
							visible: false,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "SHIPPING"
							}),
							width: "4rem"
						}),
						new sap.m.Column({
							minScreenWidth: "Desktop",
							demandPopin: true,
							visible: false,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "SHIPPING STATUS"
							}),
							width: "4rem"
						}),
						new sap.m.Column({
							minScreenWidth: "Desktop",
							demandPopin: true,
							popinDisplay: sap.m.PopinDisplay.Inline,
							header: new sap.m.Text({
								text: "SCHEDULE DATE"
							}),
							visible: false,
							width: "6rem"
						})
					]
				}).addStyleClass("sapUiSizeCompact");
				oNewTable.bindItems({
					path: "customerModel>/OrdItemSet",
					filters: [new Filter("DocNumber", FilterOperator.EQ, sDocNo)],
					template: oItemTemplate
				});
				oTable.insertItem(new sap.m.ColumnListItem({
					cells: [
						oNewTable
					]
				}).addStyleClass("sapUiSizeCompact"), parseInt(index) + 1);
			} else {
				oTable.removeItem(aItems[parseInt(index) + 1]);
				oSource.setSrc("sap-icon://navigation-right-arrow");
			}
		},

		openCardTypeBalanceKAAI: function (oEvent) {
			if (!this.CardTypeBalancePopup) {
				this.CardTypeBalancePopup = sap.ui.xmlfragment("CardTypeBalances", "com.bobs.BobBazaar.fragments.CardTypeBalances", this);
				this.getView().addDependent(this.CardTypeBalancePopup);
			}
			//SR 197284 - R27 Concession enhancements - chornigold - 8/23/2023
			//step 1: find the binding for the text property of the event's source
			// var sDocNumber = oEvent.getSource().getBinding("text").getContext().getObject().DocNumber;
			//composite bidning for formatter based off docnumber means we need to change this logic
			// var sDocNumber = oEvent.getSource().getBindingContext("CustomerDetailsView").getObject().DocNumber;
			var sDocNumber = oEvent.getSource().getBinding("text").getBindings()[0].getContext().getObject().DocNumber;
			this.getCardTypeBalances(sDocNumber);
			// if (this.getModel("CustomerDetailsView")) {
			// 	this.getCardTypeBalances(oEvent.getSource().getBindingContext("CustomerDetailsView").getObject().DocNumber);
			// } else {
			// 	this.getCardTypeBalances(this.getModel("OrderDetailsView").getProperty(oEvent.getSource().getParent().getBindingContextPath()).DocNumber);
			// }
			this.CardTypeBalancePopup.openBy(oEvent.getSource());
		},

		openCardTypeBalance: function (oEvent) {
			if (!this.CardTypeBalancePopup) {
				this.CardTypeBalancePopup = sap.ui.xmlfragment("CardTypeBalances", "com.bobs.BobBazaar.fragments.CardTypeBalances", this);
				this.getView().addDependent(this.CardTypeBalancePopup);
			}
			//SR 197284 - R27 Concession enhancements - chornigold - 8/23/2023
			//step 1: find the binding for the text property of the event's source
			// var sDocNumber = oEvent.getSource().getBinding("text").getContext().getObject().DocNumber;
			//composite binding for formatter based off docnumber means we need to change this logic
			// var sDocNumber = oEvent.getSource().getBinding("text").getBindings()[0].getValue();
			var sDocNumber = oEvent.getSource().getBinding("text").getBindings()[0].getContext().getObject().DocNumber;
			this.getCardTypeBalances(sDocNumber);
			// if (this.getModel("CustomerDetailsView")) {
			// 	this.getCardTypeBalances(oEvent.getSource().getBindingContext("CustomerDetailsView").getObject().DocNumber);
			// } else {
			// 	this.getCardTypeBalances(this.getModel("OrderDetailsView").getProperty(oEvent.getSource().getParent().getBindingContextPath()).DocNumber);
			// }
			this.CardTypeBalancePopup.openBy(oEvent.getSource());
		},
		getCardTypeBalances: function (sDocNum) {
			var oViewModel;
			if (!this.getModel("CustomerDetailsView")) {
				oViewModel = new JSONModel({
					CardTypeBalanceSet: []
				});
				this.getView().setModel(oViewModel, "CustomerDetailsView");
			} else {
				oViewModel = this.getModel("CustomerDetailsView");
			}
			var that = this,
				oModel = this.getModel("customerModel");
			oModel.read("/OrdPaymentsSet", {
				filters: [new Filter("Vbeln", FilterOperator.EQ, sDocNum)], //41889
				success: function (data) {
					oViewModel.setProperty("/CardTypeBalanceSet", data.results);
					//	that.openCardTypeBalance();
				},
				error: function (eResponse) {
					oViewModel.setProperty("/CardTypeBalanceSet", []);
					that._showMessageBox("Error", "dataFetchError", "", "Card Types", "");
				}
			});
		},
		//Krishnakant -02112023 - Accomodation/Concession Linnks in Related Order -End
		//SR 158266 - Accommodation / Concession enhancements - chornigold - 2/16/2023
		onOrderPaymentAmountPress: function (oEvent) {
			if (!this._PaymentBreakdownModal) {
				this._PaymentBreakdownModal = sap.ui.xmlfragment("blah", "com.bobs.BobBazaar.fragments.PaymentBreakdown", this);
				this.getView().addDependent(this._PaymentBreakdownModal);
			}
			this._PaymentBreakdownModal.openBy(oEvent.getSource());
		},
		//SR 164935 - Zone Pricing Phase 1 - chornigold - 2/24/2023
		//getShippingPointHValueHelp getShippingPointValueHelp
		ShipViaConfirmation: function (oEvent) {
			var oDataModel = this.getModel("data").getData(),
				oSource = oEvent.getSource(),
				// sText = "Ship via changes may change line-item ZIP code and it may redetermine the article zone price",
				sText =
				"Changing the shipping method may redetermine the line item ZIP code, and result in different article pricing per the Zone Pricing Guidelines. Please confirm that you want to process this change.",
				that = this,
				oSourceEvent = oEvent;
			//????? - need to add that zonepricecode property here? - chornigold - 10/25/2023
			//dont ask for confirmation on Related orders
			if (this.getModel("OD").getProperty("/Ropnum") !== "") {
				if (oSource.getId().includes("idAllShippingPoint")) {
					that.getShippingPointHValueHelp(oSourceEvent);
				} else {
					that.getShippingPointValueHelp(oSourceEvent);
				}
				return;
			}
			if (!this.getModel("data").getProperty("/ZonePricing")) {
				oDataModel.verifiedShipViaChange = true;
			}
			if (oDataModel.verifiedShipViaChange) {
				// oDataModel.verifiedShipViaChange = false;
				if (oSource.getId().includes("idAllShippingPoint")) {
					that.getShippingPointHValueHelp(oSourceEvent);
				} else {
					that.getShippingPointValueHelp(oSourceEvent);
				}
			} else {
				sap.m.MessageBox.confirm(sText, {
					title: "Warning",
					initialFocus: sap.m.MessageBox.Action.OK,
					onClose: function (sButton) {
						if (sButton === MessageBox.Action.OK) {
							oDataModel.verifiedShipViaChange = true;
							oSource.fireValueHelpRequest();
						} else if (sButton === MessageBox.Action.CANCEL) {
							return;
						}
					}
				});
			}
		},
		//SR 182624 - CPU/Take-With Revenue recognition - chornigold - 5/8/2023
		onTakeWithQtyChange: function (oEvent) {
			var oViewModel = this.getModel("OD"),
				sPath = oEvent.getSource().getBindingContext("OD").getPath(),
				oItem = oViewModel.getProperty(sPath),
				sQuantity = oEvent.getSource().getValue();
			if (isNaN(parseFloat(sQuantity)) || parseFloat(sQuantity) < 1) {
				sQuantity = "1";
			}
			oItem.TakewithQty = Math.min(parseFloat(sQuantity), parseFloat(oItem.ReqQty)).toString();
			// this._simulateOrder();
			if (this.getView().getControllerName().includes("OrderDetails")) {
				this.updateOrder(true);
			} else if (this.getView().getControllerName().includes("CreateOrder")) {
				this.postOrder(true);
			} else if (this.getView().getControllerName().includes("OrderDetails")) {
				oViewModel = this.getModel("OrderDetailsView");
			}
		},
		onTakeWithCheckChange: function (oEvent) {
			var oViewModel = "",
				sPath = oEvent.getSource().getBindingContext("OD").getPath(),
				oItem = this.getModel("OD").getProperty(sPath),
				oItemDate = "",
				oSource = oEvent.getSource(),
				that = this;
			if (this.getView().getControllerName().includes("OrderDetails")) {
				oViewModel = this.getModel("OrderDetailsView");
				oItemDate = oItem.AvailDt;
			} else if (this.getView().getControllerName().includes("CreateOrder")) {
				oViewModel = this.getModel("CreateManualOrderView");
				oItemDate = oItem.AtpDate;
			}
			if (oItemDate > new Date() && !oViewModel.getProperty("/TakeWithNowValidated")) {
				this.getModel("ZFIO_ORDER_SRV").callFunction("/PriceOverride", {
					method: "GET",
					urlParameters: {
						"UserId": "DUMMY",
						"Password": "",
						"OrdType": this.getModel("OD").getProperty("/OrderType"),
						"Store": this.getModel("Header").getProperty("/Store")
					},
					success: function (oData) {
						if (oData.results.length > 0) {
							if (oData.results[0].Flag === "X") {
								oViewModel.setProperty("/TakeWithNowValidated", true);
								if (oSource.getSelected()) {
									oItem.TakewithChk = "X";
									oItem.TakewithQty = oItem.ReqQty.toString();
								} else {
									oItem.TakewithChk = "";
									oItem.TakewithQty = "";
								}
								if (that.getView().getControllerName().includes("OrderDetails")) {
									that.updateOrder(true);
								} else if (that.getView().getControllerName().includes("CreateOrder")) {
									that.postOrder(true);
								}
							} else {
								//log in
								if (!that._oTWNLogin) {
									that._oTWNLogin = sap.ui.xmlfragment("TWNLogin", "com.bobs.BobBazaar.fragments.TakeWithNowLogin", that);
									that._oTWNLogin.addStyleClass("sapUiSizeCompact");
									that.getView().addDependent(that._oTWNLogin);
								}
								that._oTWNLogin.open();
								var oModel = new JSONModel({
									User: "",
									Password: "",
									SelectedItemPath: sPath,
									SelectedSource: oSource,
									mode: "login",
									Comment: ""
								});
								that._oTWNLogin.setModel(oModel);
							}
						}
					},
					error: function (oResponse) {
						MessageToast.show("You are not authorized");
					}
				});
			} else {
				if (oEvent.getSource().getSelected()) {
					oItem.TakewithChk = "X";
					oItem.TakewithQty = oItem.ReqQty.toString();
				} else {
					oItem.TakewithChk = "";
					oItem.TakewithQty = "";
				}
				if (this.getView().getControllerName().includes("OrderDetails")) {
					this.updateOrder(true);
				} else if (this.getView().getControllerName().includes("CreateOrder")) {
					this.postOrder(true);
				}
			}
		},
		takeWithNowLogin: function (oEvent) {
			var oOModel = this.getModel("ZFIO_ORDER_SRV"),
				oOD = this.getModel("OD"),
				oViewModel = "",
				loginData = this._oTWNLogin.getModel().getProperty("/"),
				oStore = this.getModel("Header").getProperty("/Store"),
				oItem = oOD.getProperty(this._oTWNLogin.getModel().getProperty("/SelectedItemPath")),
				oCheckBox = this._oTWNLogin.getModel().getProperty("/SelectedSource"),
				that = this;
			that._oTWNLogin.setBusy(true);
			if (this.getView().getControllerName().includes("OrderDetails")) {
				oViewModel = this.getModel("OrderDetailsView");
			} else if (this.getView().getControllerName().includes("CreateOrder")) {
				oViewModel = this.getModel("CreateManualOrderView");
			}
			oOModel.callFunction("/PriceOverride", {
				method: "GET",
				urlParameters: {
					"UserId": loginData.User,
					"Password": window.btoa(loginData.Password),
					"OrdType": oOD.getProperty("/OrderType"),
					"Store": oStore
				},
				success: function (oData) {
					if (oData.results.length > 0) {
						if (oData.results[0].Flag) {
							loginData.mode = "comment";
							that._oTWNLogin.getModel().refresh();
							that._oTWNLogin.setBusy(false);
						} else {
							oViewModel.setProperty("/TakeWithNowValidated", false);
							oCheckBox.setSelected(!oCheckBox.getSelected());
							// that._oTWNLogin.close();
							that._oTWNLogin.setBusy(false);
							sap.m.MessageToast.show(oData.results[0].Message);
						}
					}
				},
				error: function (oResponse) {
					oViewModel.setProperty("/TakeWithNowValidated", false);
					oCheckBox.setSelected(!oCheckBox.getSelected());
					MessageToast.show("Login Failed!");
					that._oTWNLogin.close();
					that._oTWNLogin.setBusy(false);
				}
			});
		},
		takeWithNowComment: function (oEvent) {
			var oViewModel = "",
				oDataModel = this.getModel("data"),
				loginData = this._oTWNLogin.getModel().getProperty("/"),
				oItem = "",
				oCheckBox = loginData.SelectedSource;
			if (this.getView().getControllerName().includes("OrderDetails")) {
				oViewModel = this.getModel("OrderDetailsView");
			} else if (this.getView().getControllerName().includes("CreateOrder")) {
				oViewModel = this.getModel("CreateManualOrderView");
			}
			oItem = this.getModel("OD").getProperty(loginData.SelectedItemPath);
			oViewModel.setProperty("/TakeWithNowValidated", true),
				loginData.mode = "login";
			if (oCheckBox.getSelected()) {
				oItem.TakewithChk = "X";
				oItem.TakewithQty = oItem.ReqQty.toString();
			} else {
				oItem.TakewithChk = "";
				oItem.TakewithQty = "";
			}
			oViewModel.refresh();
			//notes
			if (!this.NotesLoaded) {
				this.setNotes();
				this.NotesLoaded = true;
			}
			this.getModel("data").setProperty("/NewSalesNote", this.getModel("data").getProperty("/NewSalesNote").concat(loginData.Comment +
				" ------ Take-With Now Approved by " + loginData.User + "\n"));
			this._oTWNLogin.close();
		},
		closeTWNLogin: function (oEvent) {
			var oItem = this.getModel("OD").getProperty(this._oTWNLogin.getModel().getProperty("/SelectedItemPath")),
				oCheckBox = this._oTWNLogin.getModel().getProperty("/SelectedSource"),
				oViewModel = "";
			if (this.getView().getControllerName().includes("OrderDetails")) {
				oViewModel = this.getModel("OrderDetailsView");
			} else if (this.getView().getControllerName().includes("CreateOrder")) {
				oViewModel = this.getModel("CreateManualOrderView");
			}
			oViewModel.setProperty("/TakeWithNowValidated", false);
			oCheckBox.setSelected(!oCheckBox.getSelected());
			this._oTWNLogin.close();
		},
		//SR 197284 - Accommodation enhancements R27 - moved this code and modified models for reuse - chornigold - 8/23/2023
		//Accommodation Change - Krishnakant - 11072022 - Start
		handleAccommodationPress: function (oEvent) {
			this.getModel("CustomerDetailsView").setProperty("/showAccommodationTable", true);
		},
		handleAdjustmentPress: function (oEvent) {
			this.getModel("CustomerDetailsView").setProperty("/showAdjustmentTable", true);
		},
		getAccommodationData: function (oEvent) {
			var oViewModel = "",
				sDocNumber,
				type,
				that = this,
				oCModel = this.getModel("customerModel"),
				oDataModel = this.getModel("data");
			if (this.getModel("CustomerDetailsView")) {
				oViewModel = this.getModel("CustomerDetailsView");
				type = "F"; //Customer Level Dashbaord Accomodation chnaged by apaleru on 10/12/2023
			} else if (this.getModel("OrderDetailsView")) {
				oViewModel = this.getModel("OrderDetailsView");
				sDocNumber = oViewModel.getData().Order.DocNumber;
				type = "E"; //Order Level Dashbaord Accomodation chnaged by apaleru on 10/12/2023
			}
			oViewModel.setProperty("/busy", true);
			oCModel.read("/CustomerSet" + "('" + that.sKunnr + "')/CustOrder", {
				//filters: [new Filter("OrdType", FilterOperator.EQ, "ZCR")],
				filters: [
					new Filter("OrdType", FilterOperator.EQ, "ZCR"),
					new Filter("DocNumber", FilterOperator.EQ, sDocNumber),
					new Filter("Source", FilterOperator.EQ, type)
				],
				// urlParameters: { 
				// 	"$expand": "CustOrder"
				// },
				success: function (oData) {
					var aItems = oData.results,
						fAmount = 0,
						fGiftAmount = 0,
						fCuarAmount = 0,
						fRefundAmount = 0,
						// iAmountAcc20 = 0,
						// iAmountAcc30 = 0,
						// iAmountGIF20 = 0,
						// iAmountGIF30 = 0,
						// iAmountCUAR20 = 0,
						// iAmountCUAR30 = 0,
						// iAmountREF20 = 0,
						// iAmountREF30 = 0,
						iNumAccommodation = aItems.length;
					// oAccommodations = {
					// 	CustOrderAccommodations: aItems,
					// 	TotalAccommodations: 0,
					// 	TotalAccommodationAmount: 0,
					// 	TotalAccommodationGiftCards: 0,
					// 	TotalAccommodationRefund: 0,
					// 	TotalCUARAmount: 0
					// };
					for (var i = 0; i < aItems.length; i++) {
						//SR 197284 - Accommodation enhancements R27 - moved this code and modified models for reuse - chornigold - 10/3/2023
						if (aItems[i].OrdType === "ZCR") {
							fAmount -= parseFloat(aItems[i].OrderValue);
							if (aItems[i].GiftAmt !== "") {
								fGiftAmount -= parseFloat(aItems[i].GiftAmt);
							}
							if (aItems[i].CuarAmt !== "") {
								fCuarAmount -= parseFloat(aItems[i].CuarAmt);
							}
							if (aItems[i].RefundAmt !== "") {
								fRefundAmount -= parseFloat(aItems[i].RefundAmt);
							}
						} else if (aItems[i].OrdType === "ZDR") {
							fAmount += parseFloat(aItems[i].OrderValue);
							if (aItems[i].GiftAmt !== "") {
								fGiftAmount += parseFloat(aItems[i].GiftAmt);
							}
							if (aItems[i].CuarAmt !== "") {
								fCuarAmount += parseFloat(aItems[i].CuarAmt);
							}
							if (aItems[i].RefundAmt !== "") {
								fRefundAmount += parseFloat(aItems[i].RefundAmt);
							}
						}
						// if (aItems[i].GiftAmt !== undefined && aItems[i].GiftAmt !== "") {
						// 	//iGiftItems = (parseFloat(iGiftItems) + parseFloat(aItems[i].GiftAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountGIF20 = (parseFloat(iAmountGIF20) + parseFloat(aItems[i].GiftAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountGIF30 = (parseFloat(aItems[i].GiftAmt) + parseFloat(iAmountGIF30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].OrderValue !== undefined && aItems[i].OrderValue !== "") {
						// 	//iAmount = (parseFloat(iAmount) + parseFloat(aItems[i].OrderValue)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountAcc20 = (parseFloat(iAmountAcc20) + parseFloat(aItems[i].OrderValue)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountAcc30 = (parseFloat(aItems[i].OrderValue) + parseFloat(iAmountAcc30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].RefundAmt !== undefined && aItems[i].RefundAmt !== "") {
						// 	//iRefund = (parseFloat(iRefund) + parseFloat(aItems[i].RefundAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountREF20 = (parseFloat(iAmountREF20) + parseFloat(aItems[i].RefundAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountREF30 = (parseFloat(aItems[i].RefundAmt) + parseFloat(iAmountREF30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].CuarAmt !== undefined && aItems[i].CuarAmt !== "") {
						// 	//iCuarAmount = (parseFloat(iCuarAmount) + parseFloat(aItems[i].CuarAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountCUAR20 = (parseFloat(iAmountCUAR20) + parseFloat(aItems[i].CuarAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountCUAR30 = (parseFloat(aItems[i].CuarAmt) + parseFloat(iAmountCUAR30)).toFixed(2);
						// 	}
						// }
					}
					// iAmount = (parseFloat(iAmountAcc20) - parseFloat(iAmountAcc30)).toFixed(2);
					// iCuarAmount = (parseFloat(iAmountCUAR20) - parseFloat(iAmountCUAR30)).toFixed(2);
					// iGiftItems = (parseFloat(iAmountGIF20) - parseFloat(iAmountGIF30)).toFixed(2);
					// iRefund = (parseFloat(iAmountREF20) - parseFloat(iAmountREF30)).toFixed(2);
					oDataModel.setProperty("/customerData/Accommodations", {
						"CustOrderAccommodations": aItems,
						"TotalAccommodations": iNumAccommodation,
						"TotalAccommodationAmount": fAmount,
						"TotalAccommodationGiftCards": fGiftAmount,
						"TotalAccommodationRefund": fRefundAmount,
						"TotalCUARAmount": fCuarAmount
					});
					// oViewModel.setProperty("/CustOrderAccommodations", aItems);
					// oViewModel.setProperty("/TotalAccommodation", iAccommodation);
					// oViewModel.setProperty("/TotalAccommodationAmount", iAmount);
					// oViewModel.setProperty("/TotalAccommodationGiftCards", iGiftItems);
					// oViewModel.setProperty("/TotalAccommodationRefund", iRefund);
					// oViewModel.setProperty("/TotalCUARAmount", iCuarAmount);
					oViewModel.setProperty("/busy", false);
				},
				error: function (eError) {
					// oViewModel.setProperty("/CustOrderAccommodations", []);
					// oViewModel.setProperty("/TotalAccommodation", 0);
					// oViewModel.setProperty("/TotalAccommodationAmount", 0);
					// oViewModel.setProperty("/TotalAccommodationGiftCards", 0);
					// oViewModel.setProperty("/TotalAccommodationRefund", 0);
					oViewModel.setProperty("/busy", false);
				}
			});

		},
		getAccommodationOrderData: function (oEvent) {
			var oViewModel = "",
				sDocNumber,
				type,
				that = this,
				oCModel = this.getModel("customerModel"),
				oDataModel = this.getModel("data");
			if (this.getModel("OrderDetailsView")) {
				oViewModel = this.getModel("OrderDetailsView");
				sDocNumber = oViewModel.getData().Order.DocNumber;
				type = "E"; //Order Level Dashbaord Accomodation chnaged by apaleru on 10/12/2023
			}
			oViewModel.setProperty("/busy", true);
			oCModel.read("/CustomerSet" + "('" + that.sKunnr + "')/CustOrder", {
				//filters: [new Filter("OrdType", FilterOperator.EQ, "ZCR")],
				filters: [
					new Filter("OrdType", FilterOperator.EQ, "ZCR"),
					new Filter("DocNumber", FilterOperator.EQ, sDocNumber),
					new Filter("Source", FilterOperator.EQ, type)
				],
				// urlParameters: { 
				// 	"$expand": "CustOrder"
				// },
				success: function (oData) {
					var aItems = oData.results,
						fAmount = 0,
						fGiftAmount = 0,
						fCuarAmount = 0,
						fRefundAmount = 0,
						// iAmountAcc20 = 0,
						// iAmountAcc30 = 0,
						// iAmountGIF20 = 0,
						// iAmountGIF30 = 0,
						// iAmountCUAR20 = 0,
						// iAmountCUAR30 = 0,
						// iAmountREF20 = 0,
						// iAmountREF30 = 0,
						iNumAccommodation = aItems.length;
					// oAccommodations = {
					// 	CustOrderAccommodations: aItems,
					// 	TotalAccommodations: 0,
					// 	TotalAccommodationAmount: 0,
					// 	TotalAccommodationGiftCards: 0,
					// 	TotalAccommodationRefund: 0,
					// 	TotalCUARAmount: 0
					// };
					for (var i = 0; i < aItems.length; i++) {
						//SR 197284 - Accommodation enhancements R27 - moved this code and modified models for reuse - chornigold - 10/3/2023
						if (aItems[i].OrdType === "ZCR") {
							fAmount -= parseFloat(aItems[i].OrderValue);
							if (aItems[i].GiftAmt !== "") {
								fGiftAmount -= parseFloat(aItems[i].GiftAmt);
							}
							if (aItems[i].CuarAmt !== "") {
								fCuarAmount -= parseFloat(aItems[i].CuarAmt);
							}
							if (aItems[i].RefundAmt !== "") {
								fRefundAmount -= parseFloat(aItems[i].RefundAmt);
							}
						} else if (aItems[i].OrdType === "ZDR") {
							fAmount += parseFloat(aItems[i].OrderValue);
							if (aItems[i].GiftAmt !== "") {
								fGiftAmount += parseFloat(aItems[i].GiftAmt);
							}
							if (aItems[i].CuarAmt !== "") {
								fCuarAmount += parseFloat(aItems[i].CuarAmt);
							}
							if (aItems[i].RefundAmt !== "") {
								fRefundAmount += parseFloat(aItems[i].RefundAmt);
							}
						}
						// if (aItems[i].GiftAmt !== undefined && aItems[i].GiftAmt !== "") {
						// 	//iGiftItems = (parseFloat(iGiftItems) + parseFloat(aItems[i].GiftAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountGIF20 = (parseFloat(iAmountGIF20) + parseFloat(aItems[i].GiftAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountGIF30 = (parseFloat(aItems[i].GiftAmt) + parseFloat(iAmountGIF30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].OrderValue !== undefined && aItems[i].OrderValue !== "") {
						// 	//iAmount = (parseFloat(iAmount) + parseFloat(aItems[i].OrderValue)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountAcc20 = (parseFloat(iAmountAcc20) + parseFloat(aItems[i].OrderValue)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountAcc30 = (parseFloat(aItems[i].OrderValue) + parseFloat(iAmountAcc30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].RefundAmt !== undefined && aItems[i].RefundAmt !== "") {
						// 	//iRefund = (parseFloat(iRefund) + parseFloat(aItems[i].RefundAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountREF20 = (parseFloat(iAmountREF20) + parseFloat(aItems[i].RefundAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountREF30 = (parseFloat(aItems[i].RefundAmt) + parseFloat(iAmountREF30)).toFixed(2);
						// 	}
						// }
						// if (aItems[i].CuarAmt !== undefined && aItems[i].CuarAmt !== "") {
						// 	//iCuarAmount = (parseFloat(iCuarAmount) + parseFloat(aItems[i].CuarAmt)).toFixed(2);
						// 	if (aItems[i].OrdtyRsn === "20") {
						// 		iAmountCUAR20 = (parseFloat(iAmountCUAR20) + parseFloat(aItems[i].CuarAmt)).toFixed(2);
						// 	} else if (aItems[i].OrdtyRsn === "30") {
						// 		iAmountCUAR30 = (parseFloat(aItems[i].CuarAmt) + parseFloat(iAmountCUAR30)).toFixed(2);
						// 	}
						// }
					}
					// iAmount = (parseFloat(iAmountAcc20) - parseFloat(iAmountAcc30)).toFixed(2);
					// iCuarAmount = (parseFloat(iAmountCUAR20) - parseFloat(iAmountCUAR30)).toFixed(2);
					// iGiftItems = (parseFloat(iAmountGIF20) - parseFloat(iAmountGIF30)).toFixed(2);
					// iRefund = (parseFloat(iAmountREF20) - parseFloat(iAmountREF30)).toFixed(2);
					oDataModel.setProperty("/customerData/Accommodations", {
						"CustOrderAccommodations": aItems,
						"TotalAccommodations": iNumAccommodation,
						"TotalAccommodationAmount": fAmount,
						"TotalAccommodationGiftCards": fGiftAmount,
						"TotalAccommodationRefund": fRefundAmount,
						"TotalCUARAmount": fCuarAmount
					});
					// oViewModel.setProperty("/CustOrderAccommodations", aItems);
					// oViewModel.setProperty("/TotalAccommodation", iAccommodation);
					// oViewModel.setProperty("/TotalAccommodationAmount", iAmount);
					// oViewModel.setProperty("/TotalAccommodationGiftCards", iGiftItems);
					// oViewModel.setProperty("/TotalAccommodationRefund", iRefund);
					// oViewModel.setProperty("/TotalCUARAmount", iCuarAmount);
					oViewModel.setProperty("/busy", false);
				},
				error: function (eError) {
					// oViewModel.setProperty("/CustOrderAccommodations", []);
					// oViewModel.setProperty("/TotalAccommodation", 0);
					// oViewModel.setProperty("/TotalAccommodationAmount", 0);
					// oViewModel.setProperty("/TotalAccommodationGiftCards", 0);
					// oViewModel.setProperty("/TotalAccommodationRefund", 0);
					oViewModel.setProperty("/busy", false);
				}
			});

		},
		//SR 197284 - Accommodation enhancements R27 - new code - chornigold - 8/25/2023
		onRowShiftActionAccommodation: function (oEvent) {
			var oSource = oEvent.getSource(),
				oRow = oSource.getParent().getParent(),
				sDocNo = oRow.getBindingContext("data").getObject().DocNumber,
				// oTable = this.getView().byId("idAccommodationTable"),
				oTable = oEvent.getSource().getParent().getParent().getParent(),
				aItems = oTable.getItems(),
				index = 0,
				that = this;
			for (var i in aItems) {
				if (aItems[i].getBindingContextPath() === oRow.getBindingContextPath()) {
					index = i;
				}
			}
			if (oSource.getSrc() === "sap-icon://navigation-right-arrow") {
				oSource.setSrc("sap-icon://navigation-down-arrow");
				var oItemTemplate = new sap.m.ColumnListItem({
					cells: [
						new sap.m.Text({
							text: "{customerModel>ItmNumber}"
						}),
						new sap.m.Text({
							text: "{customerModel>Article}"
						}),
						new sap.m.Text({
							text: "{customerModel>ArtDescr}"
						}),
						new sap.m.Text({
							text: "{customerModel>ShipMthd}"
						}),
						new sap.m.Text({
							text: "{customerModel>ReqQty}"
						}),
						new sap.m.Text({
							text: "{customerModel>GoofText}"
						}),
						new sap.m.Text({
							text: "{customerModel>ShipStatus}"
						}),
						new sap.m.VBox({
							items: [
								new sap.m.Text({
									text: "{customerModel>DelDate}"
								}),
								new sap.ui.core.Icon({
									src: "sap-icon://shipping-status",
									class: "redText",
									press: function (oEvent) {
										that._openDeliveryPopup(oEvent, oEvent.getSource().getBindingContext("customerModel").getObject(), that);
									}
								}).addStyleClass("sapUiTinyMarginTop")
							]
						})
					]
				});
				var oNewTable = new sap.m.Table({
					columns: [
						new sap.m.Column({
							header: new sap.m.Text({
								text: "Item #"
							}),
							width: "7%"
						}),
						new sap.m.Column({
							header: new sap.m.Text({
								text: "Sku"
							}),
							width: "10%"
						}), new sap.m.Column({
							header: new sap.m.Text({
								text: "Description"
							}),
							width: "20%"
						}),
						new sap.m.Column({
							header: new sap.m.Text({
								text: "Shipping Via"
							}),
							width: "12%"
						}), new sap.m.Column({
							header: new sap.m.Text({
								text: "Quantity"
							}),
							width: "7%"
						}), new sap.m.Column({
							header: new sap.m.Text({
								text: "Goof Proof"
							}),
							width: "7%"
						}), new sap.m.Column({
							header: new sap.m.Text({
								text: "Shipping Status"
							}),
							width: "10%"
						}), new sap.m.Column({
							header: new sap.m.Text({
								text: "Delivery Date"
							}),
							width: "10%"
						})
					]
				}).addStyleClass("sapUiSmallMarginTop sapUiSmallMarginBottom innertable tableBorder");
				oNewTable.addEventDelegate({
					onAfterRendering: function () {
						jQuery("tr.innertr").children("td.sapMListTblCell").attr('colspan', 5);
					}
				}, this);
				// ZFIO_CUSTOMER_SRV/OrdItemSet?$filter=DocNumber eq '25263'
				oNewTable.bindItems({
					path: "customerModel>/OrdItemSet",
					filters: [new Filter("DocNumber", FilterOperator.EQ, sDocNo)],
					template: oItemTemplate
				});
				oTable.insertItem(new sap.m.ColumnListItem({
					cells: [
						oNewTable
					]
				}).addStyleClass("sapUiContentPadding noBorder innertr"), parseInt(index) + 1);
				//oRow.getCells()[9].setVisible(true);
			} else {
				oTable.removeItem(aItems[parseInt(index) + 1]);
				oSource.setSrc("sap-icon://navigation-right-arrow");
				//	oRow.getCells()[9].setVisible(false);
			}
		},

		//Accommodation Change - Krishnakant - 11072022 - End
		onAccommodationDialogPress: function () {
			if (!this._oAccommodationsDialog) {
				this._oAccommodationsDialog = sap.ui.xmlfragment("AccRef", "com.bobs.BobBazaar.fragments.AccommodationsTableDialog", this);
				// to get access to the controller's model
				this.getView().addDependent(this._oAccommodationsDialog);
			}
			this.getAccommodationData();
			this._oAccommodationsDialog.open();
		},
		onAccommodationOrderDialogPress: function () {
			if (!this._oAccommodationsDialog) {
				this._oAccommodationsDialog = sap.ui.xmlfragment("AccRef", "com.bobs.BobBazaar.fragments.AccommodationsTableDialog", this);
				// to get access to the controller's model
				this.getView().addDependent(this._oAccommodationsDialog);
			}
			this.getAccommodationOrderData();
			this._oAccommodationsDialog.open();
		},

		closeAccommodationsDialog: function (oEvent) {
			this._oAccommodationsDialog.close();
		},
		//SR 164935 - Zone Pricing Toggle - chorigold - 10/25/2023
		_readZonePricingState: function (oEvent) {
			var oDataModel = this.getModel("data");
			this.getModel("ZFIO_UTILITIES_SRV").read("/GetConstantsSet(Name='" + "ZONE_PRICING_FLAG" + "',Scope='" + "FIORI_APPS" + "')", {
				// this.getModel("utilityModel").read("/GetConstantsSet", {
				urlParameters: "Name='ZONE_PRICING_FLAG',Scope='FIORI_APPS'",
				success: function (oData) {
					if (oData.Low === "X") {
						oDataModel.setProperty("/ZonePricing", true);
					} else {
						oDataModel.setProperty("/ZonePricing", false);
					}
				},
				error: function () {
					oDataModel.setProperty("/ZonePricing", false);
				}
			});
		},
			_setAffirmData: function (sPrice, frameId) {
			var frameId = frameId || "affirmTag" || "affirmTagPayment";
			var sContent =
				"<script>_affirm_config = {public_api_key: 'PPJ76KCU7OXA5TZD',script: 'https://cdn1-sandbox.affirm.com/js/v2/affirm.js'};(function(l, g, m, e, a, f, b) {var d, c = l[m] || {},h = document.createElement(f),n = document.getElementsByTagName(f)[0],k = function(a, b, c) {return function() {a[b]._.push([c, arguments])}};c[e] = k(c, e, 'set');d = c[e];c[a] = {};c[a]._ = [];d._ = [];c[a][b] = k(c, a, b);a = 0;for (b = 'set add save post open empty reset on off trigger ready setProduct'.split(''); a < b.length; a++) d[b[a]] = k(c, e, b[a]);a = 0;for (b = ['get', 'token', 'url', 'items']; a < b.length; a++) d[b[a]] = function() {};h.async = !0;h.src = g[f];n.parentNode.insertBefore(h, n);delete g[f];d(g);l[m] = c})(window, _affirm_config, 'affirm', 'checkout', 'ui', 'script', 'ready');</script><div id='prices'><p class='affirm-as-low-as' data-page-type='category' data-amount='"+sPrice+"'></p></div><script>function refresh(selector) {var elements = document.querySelectorAll(selector);affirm.widgets.as_low_as.setupElements(elements);}function updateCost(name) {var oneElement = document.querySelector('.'.concat(name));}</script>";
			this.getView().byId(frameId).setContent(null);
			this.getView().byId(frameId).setContent(sContent);
			var el = document.querySelector('.affirm-as-low-as');
			if(el){
				el.setAttribute('data-amount', sPrice);
				var elements = document.querySelectorAll('.affirm-as-low-as');
				affirm.widgets.as_low_as.setupElements(elements);	
			}
		}
	});
});