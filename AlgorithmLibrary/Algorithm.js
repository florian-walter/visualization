// Copyright 2011 David Galles, University of San Francisco. All rights reserved.
//
// Redistribution and use in source and binary forms, with or without modification, are
// permitted provided that the following conditions are met:
//
// 1. Redistributions of source code must retain the above copyright notice, this list of
// conditions and the following disclaimer.
//
// 2. Redistributions in binary form must reproduce the above copyright notice, this list
// of conditions and the following disclaimer in the documentation and/or other materials
// provided with the distribution.
//
// THIS SOFTWARE IS PROVIDED BY <COPYRIGHT HOLDER> ``AS IS'' AND ANY EXPRESS OR IMPLIED
// WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND
// FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> OR
// CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
// CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
// SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
// ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
// NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF
// ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
//
// The views and conclusions contained in the software and documentation are those of the
// authors and should not be interpreted as representing official policies, either expressed
// or implied, of the University of San Francisco

class AbstractAlgorithm {
	animationManager = null;
	canvasWidth = 0;
	canvasHeight = 0;
	actionHistory = []
	recordAnimation = true
	commands = []

	constructor(am, w, h) {
		this.animationManager = am;
		am.addListener("AnimationStarted", this, this.disableUI);
		am.addListener("AnimationEnded", this, this.enableUI);
		am.addListener("AnimationUndo", this, this.undo);
		this.canvasWidth = w;
		this.canvasHeight = h;

		//this.actionHistory = [];
		//this.recordAnimation = true;
		//this.commands = []
	}

	setCodeAlpha(code, newAlpha) {
		for (let i = 0; i < code.length; i++) {
			for (let j = 0; j < code[i].length; j++) {
				this.cmd("SetAlpha", code[i][j], newAlpha);
			}
		}
	}

	addCodeToCanvasBase(code, start_x, start_y, line_height, standard_color, layer) {
		layer = typeof layer !== 'undefined' ? layer : 0;
		let codeID = Array(code.length);
		for (let i = 0; i < code.length; i++) {
			codeID[i] = new Array(code[i].length);
			for (let j = 0; j < code[i].length; j++) {
				codeID[i][j] = this.nextIndex++;
				this.cmd("CreateLabel", codeID[i][j], code[i][j], start_x, start_y + i * line_height, 0);
				this.cmd("SetForegroundColor", codeID[i][j], standard_color);
				this.cmd("SetLayer", codeID[i][j], layer);
				if (j > 0) {
					this.cmd("AlignRight", codeID[i][j], codeID[i][j-1]);
				}
			}
		}
		return codeID;
	}

	addLabelToAlgorithmBar(labelName) {
		const element = document.createTextNode(labelName);

		const tableEntry = document.createElement("td");
		tableEntry.appendChild(element);

		const controlBar = document.getElementById("AlgorithmSpecificControls");

		//Append the element in page (in span).
		controlBar.appendChild(tableEntry);
		return element;
	}

	// TODO:  Make this stackable like radio buttons
//        (keep backwards compatible, thought)
	addCheckboxToAlgorithmBar(boxLabel) {
		const element = document.createElement("input");

		element.setAttribute("type", "checkbox");
		element.setAttribute("value", boxLabel);

		const label = document.createTextNode(boxLabel);

		const tableEntry = document.createElement("td");
		tableEntry.appendChild(element);
		tableEntry.appendChild(label);

		const controlBar = document.getElementById("AlgorithmSpecificControls");

		//Append the element in page (in span).
		controlBar.appendChild(tableEntry);
		return element;
	}

	addRadioButtonGroupToAlgorithmBar(buttonNames, groupName) {
		const buttonList = [];
		const newTable = document.createElement("table");

		for (let i = 0; i < buttonNames.length; i++) {
			const midLevel = document.createElement("tr");
			const bottomLevel = document.createElement("td");
			const button = document.createElement("input");

			button.setAttribute("type", "radio");
			button.setAttribute("name", groupName);
			button.setAttribute("value", buttonNames[i]);

			bottomLevel.appendChild(button);
			midLevel.appendChild(bottomLevel);

			const txtNode = document.createTextNode(" " + buttonNames[i]);

			bottomLevel.appendChild(txtNode);
			newTable.appendChild(midLevel);
			buttonList.push(button);
		}

		const topLevelTableEntry = document.createElement("td");
		topLevelTableEntry.appendChild(newTable);

		const controlBar = document.getElementById("AlgorithmSpecificControls");
		controlBar.appendChild(topLevelTableEntry);

		return buttonList
	}

	addControlToAlgorithmBar(type, name) {
		const element = document.createElement("input");

		element.setAttribute("type", type);
		element.setAttribute("value", name);
		//element.setAttribute("name", name);

		const tableEntry = document.createElement("td");
		tableEntry.appendChild(element);

		const controlBar = document.getElementById("AlgorithmSpecificControls");
		//Append the element in page (in span).
		controlBar.appendChild(tableEntry);

		return element;
	}

	// Overload in subclass
	sizeChanged(newWidth, newHeight) {

	}

	implementAction(callback, val) {
		const next = [callback, val];
		this.actionHistory.push(next);
		this.animationManager.StartNewAnimation(callback(val));
	}

	isAllDigits(str) {
		for (let i = str.length - 1; i >= 0; i--) {
			if (str.charAt(i) < "0" || str.charAt(i) > "9")
				return false;
		}
		return true;
	}

	normalizeNumber(input, maxLen) {
		if (!this.isAllDigits(input) || input === "") {
			return input;
		}

		return ("OOO0000" +input).substr(-maxLen, maxLen);
	}

	disableUI(event) {
		// to be overridden in base class
	}

	enableUI(event) {
		// to be overridden in base class
	}

	controlKey(key) {
		switch(key) {
			case "Backspace":
			case "Tab":
			case "ArrowLeft":
			case "ArrowUp":
			case "ArrowRight":
			case "ArrowDown":
			case "Delete":
				return true;
			default:
				return false;
		}
	}

	handleKeyboardInput(callback) {
		switch(event.key) {
			// Submit on return
			case "Enter":
				if (callback !== null) callback();
				return;
		}
	}

	returnSubmitFloat(field, callback, maxsize) {
		if (maxsize !== undefined) {
			field.size = maxsize;
		}

		return this.handleKeyboardInput(null, callback)
	}

	returnSubmit(field, callback, maxsize, intOnly) {
		if (maxsize !== undefined) {
			field.size = maxsize;
		}

		return this.handleKeyboardInput.apply(this, callback)
	}

	addReturnSubmit(field, action) {
		field.onkeydown = this.returnSubmit(field, action, 4, false);
	}

	reset()	{
		// to be overridden in base class
		// (Throw exception here?)
	}

	undo() {
		// Remove the last action (the one that we are going to undo)
		this.actionHistory.pop();
		// Clear out our data structure.  Be sure to implement reset in
		//   every AlgorithmAnimation subclass!
		this.reset();
		//  Redo all actions from the beginning, throwing out the animation
		//  commands (the animation manager will update the animation on its own).
		//  Note that if you do something non-deterministic, you might cause problems!
		//  Be sure if you do anything non-deterministic (that is, calls to a random
		//  number generator) you clear out the undo stack here and in the animation
		//  manager.
		//
		//  If this seems horribly inefficient -- it is! However, it seems to work well
		//  in practice, and you get undo for free for all algorithms, which is a non-trivial
		//  gain.
		const len = this.actionHistory.length;
		this.recordAnimation = false;

		this.actionHistory.forEach((action) => {
			this.actionHistory[0](this.actionHistory[1]);
		})

		this.recordAnimation = true;
	}

	clearHistory() {
		this.actionHistory = [];
	}

	// Helper method to add text input with nice border.
	//  AS3 probably has a built-in way to do this.   Replace when found.


	// Helper method to create a command string from a bunch of arguments
	cmd() {
		if (!this.recordAnimation)
			return

		let command = arguments[0];
		for(let i = 1; i < arguments.length; i++) {
			command = command + "<;>" + String(arguments[i]);
		}
		this.commands.push(command);
	}
}

function addLabelToAlgorithmBar(labelName)
{
    var element = document.createTextNode(labelName);
	
	var tableEntry = document.createElement("td");	
	tableEntry.appendChild(element);
	
	
    var controlBar = document.getElementById("AlgorithmSpecificControls");
	
    //Append the element in page (in span).
    controlBar.appendChild(tableEntry);
	return element;
}

// TODO:  Make this stackable like radio buttons
//        (keep backwards compatible, thought)
function addCheckboxToAlgorithmBar(boxLabel)
{	
	var element = document.createElement("input");

    element.setAttribute("type", "checkbox");
    element.setAttribute("value", boxLabel);
	
    var label = document.createTextNode(boxLabel);
	
	var tableEntry = document.createElement("td");	
	tableEntry.appendChild(element);
	tableEntry.appendChild(label);
	
    var controlBar = document.getElementById("AlgorithmSpecificControls");
	
    //Append the element in page (in span).
    controlBar.appendChild(tableEntry);
	return element;
}

function addRadioButtonGroupToAlgorithmBar(buttonNames, groupName)
{
	var buttonList = [];
	var newTable = document.createElement("table");
		
	for (var i = 0; i < buttonNames.length; i++)
	{
		var midLevel = document.createElement("tr");
		var bottomLevel = document.createElement("td");
		
		var button = document.createElement("input");
		button.setAttribute("type", "radio");
		button.setAttribute("name", groupName);
		button.setAttribute("value", buttonNames[i]);
		bottomLevel.appendChild(button);
		midLevel.appendChild(bottomLevel);
		var txtNode = document.createTextNode(" " + buttonNames[i]); 
		bottomLevel.appendChild(txtNode);
		newTable.appendChild(midLevel);	
		buttonList.push(button);
	}
	
	var topLevelTableEntry = document.createElement("td");
	topLevelTableEntry.appendChild(newTable);
	
	var controlBar = document.getElementById("AlgorithmSpecificControls");
	controlBar.appendChild(topLevelTableEntry);
	
	return buttonList
}


function addControlToAlgorithmBar(type, name) {
	
    var element = document.createElement("input");
	
    element.setAttribute("type", type);
    element.setAttribute("value", name);
//    element.setAttribute("name", name);
	
	
	var tableEntry = document.createElement("td");
	
	tableEntry.appendChild(element);
	
	
    var controlBar = document.getElementById("AlgorithmSpecificControls");
	
    //Append the element in page (in span).
    controlBar.appendChild(tableEntry);
	return element;
	
}




function Algorithm(am)
{
	
}


Algorithm.prototype.setCodeAlpha = function(code, newAlpha)
{
   var i,j;
   for (i = 0; i < code.length; i++)
       for (j = 0; j < code[i].length; j++) {
          this.cmd("SetAlpha", code[i][j], newAlpha);
       }
}


Algorithm.prototype.addCodeToCanvasBase  = function(code, start_x, start_y, line_height, standard_color, layer)
{
        layer = typeof layer !== 'undefined' ? layer : 0;
	var codeID = Array(code.length);
	var i, j;
	for (i = 0; i < code.length; i++)
	{
		codeID[i] = new Array(code[i].length);
		for (j = 0; j < code[i].length; j++)
		{
			codeID[i][j] = this.nextIndex++;
			this.cmd("CreateLabel", codeID[i][j], code[i][j], start_x, start_y + i * line_height, 0);
			this.cmd("SetForegroundColor", codeID[i][j], standard_color);
			this.cmd("SetLayer", codeID[i][j], layer);
			if (j > 0)
			{
				this.cmd("AlignRight", codeID[i][j], codeID[i][j-1]);
			}
		}
		
		
	}
	return codeID;
}


Algorithm.prototype.init = function(am, w, h)
{
	this.animationManager = am;
	am.addListener("AnimationStarted", this, this.disableUI);
	am.addListener("AnimationEnded", this, this.enableUI);
	am.addListener("AnimationUndo", this, this.undo);
	this.canvasWidth = w;
	this.canvasHeight = h;
	
	this.actionHistory = [];
	this.recordAnimation = true;
	this.commands = []
}


// Overload in subclass
Algorithm.prototype.sizeChanged = function(newWidth, newHeight)
{
	
}


		
Algorithm.prototype.implementAction = function(funct, val)
{
	var nxt = [funct, val];			
	this.actionHistory.push(nxt);
	var retVal = funct(val);
	this.animationManager.StartNewAnimation(retVal);			
}
		
		
Algorithm.prototype.isAllDigits = function(str)
{
	for (var i = str.length - 1; i >= 0; i--)
	{
		if (str.charAt(i) < "0" || str.charAt(i) > "9")
		{
			return false;

		}
	}
	return true;
}
		
		
Algorithm.prototype.normalizeNumber = function(input, maxLen)
{
	if (!this.isAllDigits(input) || input === "")
	{
		return input;
	}
	else
	{
		return ("OOO0000" +input).substr(-maxLen, maxLen);
	}
}
		
Algorithm.prototype.disableUI = function(event)
{
	// to be overridden in base class
}

Algorithm.prototype.enableUI = function(event)
{
	// to be overridden in base class
}

function controlKey(key)
{
	switch(key) {
		case "Backspace":
		case "Tab":
		case "ArrowLeft":
		case "ArrowUp":
		case "ArrowRight":
		case "ArrowDown":
		case "Delete":
			return true;
		default:
			return false;
	}
}

function handleKeyboardInput(event, callback) {
	switch(event.key) {
		// Submit on return
		case "Enter":
			if (callback !== null) callback();
			return;
	}
}

Algorithm.prototype.returnSubmitFloat = function(field, funct, maxsize)
{
	if (maxsize !== undefined)
	{
		field.size = maxsize;
	}
	return handleKeyboardInput(e)
}


Algorithm.prototype.returnSubmit = function(field, funct, maxsize, intOnly)
{
	if (maxsize !== undefined)
	{
	    field.size = maxsize;
	}
	return handleKeyboardInput
}

Algorithm.prototype.addReturnSubmit = function(field, action)
{
	field.onkeydown = this.returnSubmit(field, action, 4, false);	
}

Algorithm.prototype.reset = function()
{
	// to be overridden in base class
	// (Throw exception here?)
}
		
Algorithm.prototype.undo = function(event)
{
	// Remove the last action (the one that we are going to undo)
	this.actionHistory.pop();
	// Clear out our data structure.  Be sure to implement reset in
	//   every AlgorithmAnimation subclass!
	this.reset();
	//  Redo all actions from the beginning, throwing out the animation
	//  commands (the animation manager will update the animation on its own).
	//  Note that if you do something non-deterministic, you might cause problems!
	//  Be sure if you do anything non-deterministic (that is, calls to a random
	//  number generator) you clear out the undo stack here and in the animation
	//  manager.
	//
	//  If this seems horribly inefficient -- it is! However, it seems to work well
	//  in practice, and you get undo for free for all algorithms, which is a non-trivial
	//  gain.
	var len = this.actionHistory.length;
	this.recordAnimation = false;
	for (var i = 0; i < len; i++)
	{
		this.actionHistory[i][0](this.actionHistory[i][1]);
	}
	this.recordAnimation = true;
}


Algorithm.prototype.clearHistory = function()
{
	this.actionHistory = [];
}
		
		// Helper method to add text input with nice border.
		//  AS3 probably has a built-in way to do this.   Replace when found.
		

		// Helper method to create a command string from a bunch of arguments
Algorithm.prototype.cmd = function()
{
	if (this.recordAnimation)
	{
		var command = arguments[0];
		for(i = 1; i < arguments.length; i++)
		{
			command = command + "<;>" + String(arguments[i]);
		}
		this.commands.push(command);
	}
	
}
