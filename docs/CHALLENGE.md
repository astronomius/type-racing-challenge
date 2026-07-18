## Challenge
Develop an application that is a real-time writing competition ✍ platform️ (think of typeracer). Each person who visits a page can join a typing competition and spar with other contestants. On the main page, the application should render a current sentence to write, a time left to the next round, an input and a table with the real updated current competitor results. Its structure can look like this:

| Live progress      | Player name | Words per minute | Accuracy |
| :----------------- | :---------- | ---------------: | -------: |
| Lazy fox jumped \| | super typer |               30 |     0.97 |

Please add some of the following features. We don't expect all of them to be implemented in the given time frame — a smaller set of features that works well and is fun to play beats a long list of half-working ones.

1. Real-time updated results and player stats. When a player joins a competition he/she should be shown in the main player's table with other currently playing contestants. The table should show live data, for example "Live progress" column should show the currently typed-in text of the given player.
1. The game should consist of fixed-time rounds. In each round all currently playing people are presented with one sentence to type in. After the round time passes players are presented with the new sentence.
1. Show metrics and stats for the currently active players.
   - Words per minute - how fast the player correctly types in words. Words with errors shouldn't count.
   - Accuracy - how often the player hits the correct key. It should be the value of correctly typed-in characters to all characters in the given sentence. Feel free to extend the calculation if needed to handle edge cases.
1. Saving player results. When the same player joins the server their stats are loaded.
1. Presenting a simple loading/error states
1. Sorting the table by columns, pagination, and changing the number of rows displayed (locally).
1. Updating the current URL table sort, so we get the same sorting results when the page gets refreshed.
1. And adding anything else that you think will be useful for the user...

_Note: There are no formal "UX" designs for this exercise, so it's okay if it doesn't look polished. Hint: there are many ready libraries so you don't have to write UI from scratch._