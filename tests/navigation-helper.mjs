// Interact with the real disclosure before using secondary mobile navigation.
export async function expandNavigation(page){
 const toggle=page.locator('.mobile-nav-toggle');
 if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
}
