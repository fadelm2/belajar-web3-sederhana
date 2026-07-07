const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SimpleStorage", function () {
  let simpleStorage;

  beforeEach(async function () {
    const SimpleStorage = await ethers.getContractFactory("SimpleStorage");
    simpleStorage = await SimpleStorage.deploy();
    await simpleStorage.waitForDeployment();
  });

  it("Should return the initial value of 0", async function () {
    expect(await simpleStorage.getNumber()).to.equal(0);
  });

  it("Should store the new value", async function () {
    const tx = await simpleStorage.setNumber(42);
    await tx.wait();
    expect(await simpleStorage.getNumber()).to.equal(42);
  });

  it("Should emit NumberChanged event on setNumber", async function () {
    await expect(simpleStorage.setNumber(100))
      .to.emit(simpleStorage, "NumberChanged")
      .withArgs(100);
  });
});
