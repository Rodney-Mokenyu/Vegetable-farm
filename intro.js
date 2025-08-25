/* 
it is a mystery box game where you get to first pick the number of teams you want for the game with a minimum number of teams being 2 and max being 4.

then when user selects number of teams, an input field(textarea) shows up prompting the user to enter a aertain number of sentences that corresponds to the number of teams selected. if two teams, they will have to enter 16 sentences, if 3 teams, 24, if 4 teams, 20 sentences..

then when they finish entering the sentences, they click on the start game button which is below that text field.

if the user enters a number of sentences that are morethan the required number for the number of teams they selected, only the designated number for that version will be selected randomly from the sentence bank. for example if user picked two teams, and then entered 17 sentences, only 16 will be selected randomly.

if the number of sentences entered are less, then they will be selected randomly with repetitions. however on no occasion should the number of questions be less than 8.

in all these anormal situations, the user is hinted to enter the right number of will experience the anormally. e.g. user types 17sentences for a two teams version, then immediately a red text shows below the text area (inbetween the textarea and the start game button) telling them "you have entered 17 questions, only 16 will be selected randomly"



Game interface:

a big main container that holds cards that are primary labelled uppercase alphabets from a and lined in grid form. in two teams mode, there will be 16 cards evenly distributed in the container and of equal shaped sizes labelled A to P, text white and colored green, have a cursor:mousepointer, turns light green on hover and active, font weight bold and size 80% of the card. on ts side, the cards are randomly mapped to the 16 sentences entered or 16/n (where n is greater than 16 if user entered n sentences) , or n-repeated if user entered n-sentences where n is less than 16.

each card has the following attributes:

1-the sentence that it maps to



2- the team that trigered it (Team A or TeamB or...TeamD)



for the game, by default teamA makes the first move. and the team who is currently playing would have their name box colored (highlighted) light yellow with solid background.



 upon click, the card triggers a showContent method that creates an overlay display container that has dashed borders of thick green nature and white smoke background. in this display container is shown the sentence that was mapped to the card that called showContent, then below the sentence(about two lines is a green light bold text that reads "next", is underlined and has cursor:pointer. upon clicking next, the display container changes its contents and shows 1green 3dbox with text "Keep", 1yellow 3d box with text "Give to all" and n-other 3d boxes of color red with their texts "Give to team-X", "Give to team-Y",...  "Give to team-Z" respectively, with team-X,Y,and Z being the other team names who are currently not the one playing. upon hover, they give the impression of a Bootstrap button. they have a small box shadow with right and bottom offsets. 

for any 3dbox clicked, a random integer between -8000 and +9000 which is a multiple of 100.



all teams have a score attribute that can be updated as game goes on.

the team names are all shown above the main container that carries all lettered cards, in this form TeamName: P where P isthe team score. (this label is represented as a little rectangle with nice font and padding)



now when a 3d card is clicked, the integer generated can be added to the scores of each team depending on which 3d card was clicked by the active team.

if green box, the integer is added to the team's(who clicked the card and then the 3d box) score

if give to all box, then the integer replicated with each replica added to each of the other teams' score.

if "give to team-Y" is clicked, then the said integer will be added only to team Y score.



visually show how points are added:

when the integer is being added, play an audio called "veryGood.mp3" if green box was clicked else play an audio called "cooked.mp3"

also visually show in the score section of the team undergoing the score update, how that score is either increasing or decreasing(depending on whether the integer was plus or minus)

this should be done quickly in like 3seconds max, 



also when a 3dbox is clicked, the integer generated should be reflected on the card that trigered the displaycontainer by flipping the card, changing its content=the integer and changing its color to red if the integer was a negative one or blue if it was a positive one.



after all these, the display container should change it's content to: click "switch teams" to continue. with the height of the container also shrinking to about the size of this smaller sentence but with small padding.  and the displayCOntainer disappearing when the "switch teams" button is clicked.

N.B. when the box is clicked, the displayContainer temporaly disaappears and only shows back afte all the events that the 3d box triggers have passed.



below the main gaim container interface, is three buttons from left to right as "<--Back"  "switch teams"  "fullscreen"



when switch teams is clicked, the game control is passed from the current team to the next indexed team.(e.g. from A to B, from B to C or from C to D  or D to A)

and the teams can repeat thesame events as the previous 

until all cards are flippped then switch teams button becomes inactive(immediately the last card is flipped), also display container would not show the prompt to click switch teams button, rather it will appear as a button that says "finish" which when clicked, again disappears the display container and shows up a new almost transparent container that anounces the winer in the format:"the winner is Team-X, with some animations scattered on the screen like the little flower like pieces of papers popped in the air when a team wins a footbal cup"



also when fullscreen button is clicked, game interface takes up full screen.







build this using bootstrap, css, html5 and js. make it fully responsive, use beautiful fonts that are clear, playfull and readable

*/