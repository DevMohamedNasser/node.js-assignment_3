/**
 * @param {number[]} nums
 * @return {number}
 */
var majorityElement = function(nums) {
    let counter = 0;
    let element = 0;

    for (num of nums) {
        if (!counter) element = num

        if (num == element) counter++;
        else counter--;
    }
    return element;
};