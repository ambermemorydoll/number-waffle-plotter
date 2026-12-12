# Plotter for Number Waffle

Plotter for Number Waffle is a React Vite-based web companion application for the [Number Waffle](https://wafflegame.net/numberwaffle) puzzle game created by [James Robinson](https://github.com/jamesjessian).

# Try it now at https://ambermemorydoll.github.io/number-waffle-plotter/!

## Showcase

![Showcase screenshots](https://raw.githubusercontent.com/ambermemorydoll/number-waffle-plotter/refs/heads/master/repo-img/showcase-screenshots.webp)

## Usage

The plotter provides a blank grid with a layout matching the Number Waffle game board. Each tile not occupied with a sum can be filled with a potential number and one of four colours indicating the user's confidence in that number being in the correct position.

It is intended to be used in another tab or on another device while solving Number Waffle, to plan out number positions before committing them in-game. Number Waffle provides the player a star rating based on the number of swaps remaining at the end (up to a maximum of 5), so this app makes it significantly easier to prioritise swaps that result in two numbers reaching their correct positions simultaneously and achieve higher star ratings.

I have been using an earlier iteration of this tool that I threw together some time ago and have been able to consistently achieve 5 stars almost every day after getting used to it.

## Is this cheating?

_Maybe._

## Features

- **Four confidence ratings:** Colour-code your entered numbers to easily identify which tiles you're certain about.
- **Arrow navigation:** Use the directional buttons to quickly navigate across the board for efficient row completion. Clicking tiles directly is also possible.
- **Autofill function:** Click the `Autofill` button to retrieve the default state of today's Number Waffle puzzle. _(Experimental, powered by GitHub Actions)_
- **Clear option:** Click the `Clear` button in the top-left for options to clear tiles based on confidence level.
- **Number Waffle game shortcut:** Click the `Game` button in the top-right to open Number Waffle in a new tab.
- **Keyboard controls:** Navigate and edit the grid more quickly with a physical keyboard if available. Click the `Help` button in the top-right for a list of controls.
- **Light mode and dark mode support:** Automatically adjusts to your device's selected theme.

**This project is not affiliated with Waffle or its developer(s) in any capacity.**
