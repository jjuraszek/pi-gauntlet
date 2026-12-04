for: 3c0b3cae2aa767ceaccf988d37b158addee045ffb0bd2c6879cb3ac63502a22e

## Change
Verify shares the search and judge procedure with the pull request gate without changing its own check. Verify still refreshes the index before dispatch and gives the judge a prepared search that does not write to the cache. Verify still accepts an existing design-named predecessor outside the configured spec folders and leaves write eligibility to the mark writer.

## Expected to move
