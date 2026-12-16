import test from 'node:test';
import assert from 'node:assert/strict';
import {groupNumberInput} from '../public/number-input.mjs';

test('groups integer prices by thousands with spaces',()=>{
 assert.equal(groupNumberInput('332000').value,'332 000');
 assert.equal(groupNumberInput('123456789').value,'123 456 789');
});
test('keeps decimal values and accepts pasted grouping spaces',()=>{
 assert.equal(groupNumberInput('1234567.89').value,'1 234 567.89');
 assert.equal(groupNumberInput('1 234 567,89').value,'1 234 567,89');
});
test('preserves caret position while a new thousands separator appears',()=>{
 assert.deepEqual(groupNumberInput('3320',4),{value:'3 320',selectionStart:5,selectionEnd:5});
 assert.deepEqual(groupNumberInput('332000',3),{value:'332 000',selectionStart:3,selectionEnd:3});
});
test('removing all digits leaves an empty editable value',()=>{
 assert.deepEqual(groupNumberInput('',0),{value:'',selectionStart:0,selectionEnd:0});
});

test('money input groups sums, localizes decimals and keeps invalid signs visible',async()=>{
 const {groupMoneyInput}=await import('../public/number-input.mjs');
 assert.equal(groupMoneyInput('300000').value,'300 000');
 assert.equal(groupMoneyInput('250000.50').value,'250 000,50');
 assert.equal(groupMoneyInput('1 234,56').value,'1 234,56');
 assert.equal(groupMoneyInput('').value,'');
 for(const v of ['-100','abc','1,2.3'])assert.equal(groupMoneyInput(v).value,v);
 assert.equal(groupMoneyInput('1234',4).selectionStart,5);
});
